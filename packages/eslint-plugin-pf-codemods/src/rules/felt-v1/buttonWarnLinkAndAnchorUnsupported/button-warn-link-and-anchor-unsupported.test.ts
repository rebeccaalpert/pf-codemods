const ruleTester = require("../../ruletester");
import * as rule from "./button-warn-link-and-anchor-unsupported";

const message =
  'Button is an action button and does not support link/anchor behavior (component or href). Use a Felt link or CTA component instead.';

ruleTester.run("button-warn-link-and-anchor-unsupported", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button href="/docs" />` },
    { code: `<Button href="/docs" />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button variant="link">X</Button>` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button variant="primary">X</Button>` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button component="a" href="/docs">Docs</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button href="/docs">Docs</Button>`,
      errors: [{ message }],
    },
  ],
});
