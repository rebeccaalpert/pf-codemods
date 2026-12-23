### button-warn-icon-only-needs-accessible-name

Icon-only Buttons (a Button with an `icon` prop and no children, or a single icon element as its only child) are rendered round in Felt. They must also be given an accessible name via `aria-label` or `aria-labelledby`, since the icon provides no text. This rule flags icon-only Buttons that have neither.
