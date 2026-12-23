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
    // the default button component doesn't indicate anchor behavior
    { code: `import { Button } from '@rh-felt/react-core'; <Button component="button" onClick={fn}>X</Button>` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button component="span">X</Button>` },
    // component={undefined} / {null} fall back to default button rendering
    { code: `import { Button } from '@rh-felt/react-core'; <Button component={undefined}>X</Button>` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button component={null}>X</Button>` },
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
    // a non-button component value may be a link component
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button component={Link}>Docs</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; const as = "a"; <Button component={as}>Docs</Button>`,
      errors: [{ message }],
    },
  ],
});
