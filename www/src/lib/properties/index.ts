// Utilidades de propiedades, puras (servidor y cliente).
// Los datos se leen aparte, sólo en el servidor: getCatalog() de "@/lib/properties/server".

export * from "./geo";
export * from "./format";
export * from "./facts";
export * from "./normalize";
export * from "./card";
export * from "./catalog";
export * from "./filters";
export {
  buildEntry,
  toAssetProperty,
  toAssetListPage,
  idOf,
  publicIdOf,
  ufRateFrom,
  agentPhotos,
  personKey,
  regionOf,
  regionFull,
  REGIONES,
  COMUNA_REGION,
  COMUNA_CANON,
  type AssetProperty,
  type AssetListPage,
  type AssetOperation,
  type AssetCharacteristic,
  type AssetCharValue,
  type AssetContact,
  type BuildContext,
} from "./asset-build";
