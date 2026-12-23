const ruleTester = require("../../ruletester");
import * as rule from "./feltButton-replace-size";

const message =
  'size values "sm" and "lg" are now "small" and "large" on FeltButton. Use FeltButtonSize.small and FeltButtonSize.large.';

ruleTester.run("feltButton-replace-size", rule, {
  valid: [
    { code: `import { FeltButton } from '@rh-felt/react-styles'; <FeltButton size="lg" />` },
    { code: `<FeltButton size="sm" />` },
    { code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton size="default">X</FeltButton>` },
    { code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton>X</FeltButton>` },
  ],
  invalid: [
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton size="lg">Get started</FeltButton>`,
      output: `import { FeltButton, FeltButtonSize } from '@rh-felt/react-core'; <FeltButton size={FeltButtonSize.large}>Get started</FeltButton>`,
      errors: [
        { message: `add missing imports FeltButtonSize from @rh-felt/react-core` },
        { message },
      ],
    },
    {
      code: `import { FeltButton, FeltButtonSize } from '@rh-felt/react-core'; <FeltButton size="sm">Go</FeltButton>`,
      output: `import { FeltButton, FeltButtonSize } from '@rh-felt/react-core'; <FeltButton size={FeltButtonSize.small}>Go</FeltButton>`,
      errors: [{ message }],
    },
  ],
});
