// Capa de datos de propiedades — sólo lo SEGURO PARA SERVIDOR.
// La sincronización en vivo con Asset (cliente) se importa aparte desde
// "@/lib/properties/asset-api" y se usa a través de stores/catalog.ts.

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
