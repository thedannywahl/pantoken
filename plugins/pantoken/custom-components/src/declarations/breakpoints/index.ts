/** The extra-small viewport breakpoint, below InstUI's 30em `sm` breakpoint. */
export function breakpointDeclarations(): string {
  return `/**
 * @declaration breakpoints - Extra-small viewport width for phone-sized previews.
 * @property --instui-breakpoints-xs — Extra-small viewport width (20em / 320px).
 * @remarks usage - Import \`@pantoken/plugin-custom-components/custom-components.css\`.
 */
:root {
  --instui-breakpoints-xs: 20em;
}`;
}
