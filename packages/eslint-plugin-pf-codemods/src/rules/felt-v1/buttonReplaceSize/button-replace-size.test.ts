const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-size";

const message =
  'size values "sm" and "lg" are now "small" and "large" on Button. Use ButtonSize.small and ButtonSize.large.';

ruleTester.run("button-replace-size", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button size="lg" />` },
    { code: `<Button size="sm" />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button size="default">X</Button>` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button>X</Button>` },
    // a comment mentioning the enum must not trigger the import fallback
    { code: `import { Button } from '@rh-felt/react-core'; // ButtonSize.` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button size="lg">Get started</Button>`,
      output: `import { Button, ButtonSize } from '@rh-felt/react-core'; <Button size={ButtonSize.large}>Get started</Button>`,
      errors: [
        { message: `add missing imports ButtonSize from @rh-felt/react-core` },
        { message },
      ],
    },
    {
      code: `import { Button, ButtonSize } from '@rh-felt/react-core'; <Button size="sm">Go</Button>`,
      output: `import { Button, ButtonSize } from '@rh-felt/react-core'; <Button size={ButtonSize.small}>Go</Button>`,
      errors: [{ message }],
    },
    // an aliased enum import is used as-is instead of the canonical name
    {
      code: `import { Button, ButtonSize as BS } from '@rh-felt/react-core'; <Button size="sm">Go</Button>`,
      output: `import { Button, ButtonSize as BS } from '@rh-felt/react-core'; <Button size={BS.small}>Go</Button>`,
      errors: [{ message }],
    },
  ],
});
