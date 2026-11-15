export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type DeliveryAddress = Coordinates & {
  formattedAddress: string;
  city: string;
  street: string;
  house: string;
};
