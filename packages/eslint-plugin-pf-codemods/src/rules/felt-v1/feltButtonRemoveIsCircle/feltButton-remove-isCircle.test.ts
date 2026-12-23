const ruleTester = require("../../ruletester");
import * as rule from "./feltButton-remove-isCircle";

const message = `isCircle is no longer needed on FeltButton. Icon-only buttons are rendered round automatically.`;

ruleTester.run("feltButton-remove-isCircle", rule, {
  valid: [
    { code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton icon={<Icon />} aria-label="Add" />` },
  ],
  invalid: [
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton isCircle icon={<Icon />} aria-label="Add" />`,
      output: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton  icon={<Icon />} aria-label="Add" />`,
      errors: [{ message }],
    },
  ],
});
