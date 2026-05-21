import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import nodemailer from "npm:nodemailer"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const formatCurrency = (value: number | string | null | undefined) => {
  const num = Number(value ?? 0)
  return Number.isFinite(num) ? num.toFixed(2) : '0.00'
}

const buildAddressText = (address: any, fallback?: string | null) => {
  if (address?.full_address) return address.full_address
  const parts = [
    address?.street,
    address?.barangay,
    address?.city,
    address?.province,
    address?.region,
    address?.zip_code,
  ].filter(Boolean)
  if (parts.length > 0) return parts.join(', ')
  return fallback || '—'
}

const buildItemLines = (items: any[] | null | undefined) => {
  if (!items || items.length === 0) return '(not available)'
  return items.map((item) => {
    const displayQty = item.display_quantity ?? item.quantity
    const displayUnit = item.display_unit ? ` ${item.display_unit}` : ''
    const bundleLabel = item.bundle_label ? ` (${item.bundle_label})` : ''
    const lineTotal = Number(item.quantity ?? 0) * Number(item.unit_price ?? 0)
    return `- ${item.product?.name ?? 'Item'}${bundleLabel}: ${displayQty}${displayUnit} x ₱${formatCurrency(item.unit_price)} = ₱${formatCurrency(lineTotal)}`
  }).join('\n')
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const payload = await req.json()
    const { type, record, old_record } = payload

    // 1. Validate payload structure
    if (!record || !record.buyer_id) {
      return new Response(
        JSON.stringify({ error: "Missing buyer_id on order record." }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      )
    }
    
    // seller_id may be null on very old orders — skip seller email gracefully
    const sellerEmailRequired = !!record.seller_id;

    // 2. Initialize Supabase Admin Client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase environment variables.")
      return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500, headers: { ...corsHeaders } })
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // 3. Fetch Buyer and Seller User info from 'users' table
    const { data: buyer, error: buyerError } = await supabaseAdmin
      .from('users')
      .select('email, name')
      .eq('id', record.buyer_id)
      .single()

    const { data: seller, error: sellerError } = sellerEmailRequired
      ? await supabaseAdmin.from('users').select('email, name').eq('id', record.seller_id).single()
      : { data: null, error: null }

    if (buyerError || !buyer?.email || (sellerEmailRequired && (sellerError || !seller?.email))) {
      console.error("Error fetching users:", { buyerError, sellerError })
      return new Response(
        JSON.stringify({ error: "Could not fetch user emails." }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      )
    }

    // 3b. Fetch order items and address for invoice/details
    const { data: items, error: itemsError } = await supabaseAdmin
      .from('order_items')
      .select('quantity, unit_price, display_quantity, display_unit, bundle_label, product:products(name)')
      .eq('order_id', record.id)

    if (itemsError) {
      console.error("Error fetching order items:", itemsError)
    }

    const { data: address, error: addressError } = record.address_id
      ? await supabaseAdmin
          .from('addresses')
          .select('full_address, street, barangay, city, province, region, zip_code')
          .eq('id', record.address_id)
          .single()
      : { data: null, error: null }

    if (addressError) {
      console.error("Error fetching address:", addressError)
    }

    const addressText = buildAddressText(address, record.delivery_address)
    const itemLines = buildItemLines(items)
    const orderDetails = [
      `Order ID: ${record.id}`,
      `Status: ${record.status}`,
      `Total Amount: ₱${formatCurrency(record.total_amount)}`,
      `Payment Method: ${record.payment_method || '—'}`,
      `Delivery Address: ${addressText}`,
      '',
      'Items:',
      itemLines,
    ].join('\n')

    const orderInvoice = [
      `Invoice for Order #${record.id}`,
      '',
      `Total Amount: ₱${formatCurrency(record.total_amount)}`,
      `Payment Method: ${record.payment_method || '—'}`,
      `Delivery Address: ${addressText}`,
      '',
      'Items:',
      itemLines,
    ].join('\n')

    // 4. Set up SMTP Client
    const smtpUsername = Deno.env.get("SMTP_USERNAME")
    const smtpPassword = Deno.env.get("SMTP_PASSWORD")

    if (!smtpUsername || !smtpPassword) {
      console.error("Missing SMTP credentials.")
      return new Response(JSON.stringify({ error: "SMTP credentials not configured." }), { status: 500, headers: { ...corsHeaders } })
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: smtpUsername,
        pass: smtpPassword,
      },
    })

    const emailTasks = []

    // 5. Determine Subject and Content based on Event Type
    if (type === 'INSERT') {
      emailTasks.push(transporter.sendMail({
        from: smtpUsername,
        to: buyer.email,
        subject: `Order Confirmation #${record.id}`,
        text: `Hi ${buyer.name},\n\nYour order has been placed successfully. The seller has been notified and is reviewing your order.\n\n${orderInvoice}\n\nThank you for using Agrikultivate!`,
      }))
      
      if (seller) {
        emailTasks.push(transporter.sendMail({
          from: smtpUsername,
          to: seller.email,
          subject: `New Order Received! #${record.id}`,
          text: `Hi ${seller.name},\n\nYou have received a new order on Agrikultivate.\n\nPlease log in to your dashboard to review and prepare the order for shipment.\n\n${orderInvoice}`,
        }))
      }
    } else if (type === 'UPDATE' && record.status !== old_record?.status) {
      
      const newStatus = record.status
      const cancelledByBuyer = record.cancelled_by && record.cancelled_by === record.buyer_id
      const cancelledBySeller = record.cancelled_by && record.seller_id && record.cancelled_by === record.seller_id
      const cancellationReason = record.cancellation_reason
        ? `Reason: ${record.cancellation_reason}`
        : 'Reason: Not provided'
      
      if (newStatus === 'TO_SHIP') {
        emailTasks.push(transporter.sendMail({
          from: smtpUsername,
          to: buyer.email,
          subject: `Your Order is being prepared! #${record.id}`,
          text: `Hi ${buyer.name},\n\nGreat news! The seller has confirmed your order and is now preparing it for shipping.\n\nWe will let you know once it's out for delivery.\n\nOrder Details:\n${orderDetails}`,
        }))
      } else if (newStatus === 'COMPLETED') {
         emailTasks.push(transporter.sendMail({
          from: smtpUsername,
          to: buyer.email,
          subject: `Order Delivered successfully! #${record.id}`,
          text: `Hi ${buyer.name},\n\nYour order has been marked as completed. We hope you are satisfied with your purchase!\n\nPlease consider leaving a review for the seller.\n\nOrder Details:\n${orderDetails}`,
        }))
         if (seller) {
           emailTasks.push(transporter.sendMail({
            from: smtpUsername,
            to: seller.email,
            subject: `Order Completed! #${record.id}`,
            text: `Hi ${seller.name},\n\nOrder #${record.id} has been marked as completed. The payment will be processed according to our platform terms.\n\nOrder Details:\n${orderDetails}`,
          }))
         }
      } else if (newStatus === 'CANCELLED') {
        emailTasks.push(transporter.sendMail({
          from: smtpUsername,
          to: buyer.email,
          subject: `Order Cancelled #${record.id}`,
          text: `Hi ${buyer.name},\n\nYour order #${record.id} has been cancelled. If you believe this was an error, please contact support.\n${cancelledBySeller ? `\n${cancellationReason}` : ''}\n\nOrder Details:\n${orderDetails}`,
        }))
        if (seller) {
          emailTasks.push(transporter.sendMail({
            from: smtpUsername,
            to: seller.email,
            subject: `Order Cancelled #${record.id}`,
            text: `Hi ${seller.name},\n\nOrder #${record.id} has been cancelled. No further action is required for this order.\n${cancelledByBuyer ? `\n${cancellationReason}` : ''}\n\nOrder Details:\n${orderDetails}`,
          }))
        }
      }
    }

    // 6. Execute all email sending
    if (emailTasks.length > 0) {
      await Promise.all(emailTasks)
    }

    return new Response(
      JSON.stringify({ success: true, emails_sent: emailTasks.length }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    )

  } catch (error) {
    console.error("Webhook processing error:", error)
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error occurred" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    )
  }
})
