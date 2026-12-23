const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-plain-link-variant";

const plainMessage =
  'The "plain" variant is now "ghost" on Button. Use variant={ButtonVariant.ghost}.';
const linkMessage =
  'The "link" variant is now expressed with display={ButtonDisplay.inline} on Button.';

ruleTester.run("button-replace-plain-link-variant", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button variant="plain" />` },
    { code: `<Button variant="link" />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button variant="primary">X</Button>` },
    // anchors are flagged by the warn rule instead
    { code: `import { Button } from '@rh-felt/react-core'; <Button variant="link" href="/docs">X</Button>` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="plain" aria-label="Close" />`,
      output: `import { Button, ButtonVariant } from '@rh-felt/react-core'; <Button variant={ButtonVariant.ghost} aria-label="Close" />`,
      errors: [
        { message: `add missing imports ButtonVariant from @rh-felt/react-core` },
        { message: plainMessage },
      ],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="link">Learn more</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.inline}>Learn more</Button>`,
      errors: [
        { message: `add missing imports ButtonDisplay from @rh-felt/react-core` },
        { message: linkMessage },
      ],
    },
  ],
});
