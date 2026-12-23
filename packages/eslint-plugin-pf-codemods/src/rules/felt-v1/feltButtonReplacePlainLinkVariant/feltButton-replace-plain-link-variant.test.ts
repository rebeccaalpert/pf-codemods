const ruleTester = require("../../ruletester");
import * as rule from "./feltButton-replace-plain-link-variant";

const plainMessage =
  'The "plain" variant is now "ghost" on FeltButton. Use variant={FeltButtonVariant.ghost}.';
const linkMessage =
  'The "link" variant is now expressed with display={FeltButtonDisplay.inline} on FeltButton.';

ruleTester.run("feltButton-replace-plain-link-variant", rule, {
  valid: [
    { code: `import { FeltButton } from '@rh-felt/react-styles'; <FeltButton variant="plain" />` },
    { code: `<FeltButton variant="link" />` },
    { code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="primary">X</FeltButton>` },
    // anchors are flagged by the warn rule instead
    { code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="link" href="/docs">X</FeltButton>` },
  ],
  invalid: [
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="plain" aria-label="Close" />`,
      output: `import { FeltButton, FeltButtonVariant } from '@rh-felt/react-core'; <FeltButton variant={FeltButtonVariant.ghost} aria-label="Close" />`,
      errors: [
        { message: `add missing imports FeltButtonVariant from @rh-felt/react-core` },
        { message: plainMessage },
      ],
    },
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="link">Learn more</FeltButton>`,
      output: `import { FeltButton, FeltButtonDisplay } from '@rh-felt/react-core'; <FeltButton display={FeltButtonDisplay.inline}>Learn more</FeltButton>`,
      errors: [
        { message: `add missing imports FeltButtonDisplay from @rh-felt/react-core` },
        { message: linkMessage },
      ],
    },
  ],
});
