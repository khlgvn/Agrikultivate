export interface PSGCRegion {
  code: string;
  name: string;
  regionName: string;
}

export interface PSGCProvince {
  code: string;
  name: string;
  regionCode: string;
}

export interface PSGCCity {
  code: string;
  name: string;
  provinceCode: string;
  regionCode: string;
}

export interface PSGCBarangay {
  code: string;
  name: string;
  cityCode: string;
  provinceCode: string;
  regionCode: string;
}

const BASE_URL = 'https://psgc.gitlab.io/api';

export const fetchRegions = async (): Promise<PSGCRegion[]> => {
  const response = await fetch(`${BASE_URL}/regions/`);
  return response.json();
};

export const fetchProvinces = async (regionCode: string): Promise<PSGCProvince[]> => {
  const response = await fetch(`${BASE_URL}/regions/${regionCode}/provinces/`);
  return response.json();
};

export const fetchCities = async (provinceCode: string): Promise<PSGCCity[]> => {
  const response = await fetch(`${BASE_URL}/provinces/${provinceCode}/cities-municipalities/`);
  return response.json();
};

export const fetchBarangays = async (cityCode: string): Promise<PSGCBarangay[]> => {
  const response = await fetch(`${BASE_URL}/cities-municipalities/${cityCode}/barangays/`);
  return response.json();
};
