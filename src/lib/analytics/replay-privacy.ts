// Keep every input masked unless it is an explicitly marked calculator number.
export function maskReplayInput(value: string, element?: HTMLElement): string {
  return element?.matches('input[type="number"][data-ev-replay-number="true"]')
    && /^[0-9eE+.-]*$/.test(value)
    ? value
    : "*".repeat(value.length);
}
