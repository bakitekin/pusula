export type SegmentOption<T extends string> = { value: T; label: string };

export type SegmentedPickerProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Spoken name of the whole control ("Kategori"). Segments speak their own labels. */
  label: string;
  /** Size to the segments instead of filling the available width. */
  compact?: boolean;
};
