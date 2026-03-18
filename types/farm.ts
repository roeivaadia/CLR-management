export type FarmField = {
  id: string;
  farmerName: string;
  fieldName: string;
  lat: number;
  lon: number;
  fieldSize: number;
};

// Kept for backward compatibility with /app/test/page.tsx
export type FarmProfile = {
  farmerName: string;
  fieldName: string;
  lat: string;
  lon: string;
  fieldSize: string;
};
