const ruleTester = require("../../ruletester");
import * as rule from "./feltButton-warn-link-and-anchor-unsupported";

const message =
  'FeltButton is an action button and does not support link/anchor behavior (component or href). Use a Felt link or CTA component instead.';

ruleTester.run("feltButton-warn-link-and-anchor-unsupported", rule, {
  valid: [
    { code: `import { FeltButton } from '@rh-felt/react-styles'; <FeltButton href="/docs" />` },
    { code: `<FeltButton href="/docs" />` },
    { code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="link">X</FeltButton>` },
    { code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="primary">X</FeltButton>` },
  ],
  invalid: [
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton component="a" href="/docs">Docs</FeltButton>`,
      errors: [{ message }],
    },
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton href="/docs">Docs</FeltButton>`,
      errors: [{ message }],
    },
  ],
});
