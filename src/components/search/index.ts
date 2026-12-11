// Buscador de propiedades (portada; reutilizable en el catálogo). Todo se maneja con `useFilters`.
export { SearchBar } from "./SearchBar";
export { AdvancedFiltersModal } from "./AdvancedFiltersModal";
export { SearchPanel, SHEET_MAX_WIDTH } from "./SearchPanel";
export { PricePanel, HERO_PRICE_MAX } from "./PricePanel";
export { ActiveChip, Chip, ClearX, PanelClear, PanelLabel } from "./primitives";
export {
  ADV_DEFAULTS,
  ADV_FEATURES,
  ADV_LIMITS,
  advancedChips,
  countAdvanced,
  draftFromState,
  stateFromDraft,
  type AdvancedChip,
  type AdvancedDraft,
} from "./advanced";
