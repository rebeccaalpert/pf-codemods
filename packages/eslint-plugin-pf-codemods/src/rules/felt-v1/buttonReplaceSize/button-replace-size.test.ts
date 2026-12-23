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
  ],
});
