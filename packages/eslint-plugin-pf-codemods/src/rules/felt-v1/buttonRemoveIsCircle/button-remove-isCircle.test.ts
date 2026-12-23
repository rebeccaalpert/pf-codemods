const ruleTester = require("../../ruletester");
import * as rule from "./button-remove-isCircle";

const message = `isCircle is no longer needed on Button. Icon-only buttons are rendered round automatically.`;

ruleTester.run("button-remove-isCircle", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label="Add" />` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle icon={<Icon />} aria-label="Add" />`,
      output: `import { Button } from '@rh-felt/react-core'; <Button  icon={<Icon />} aria-label="Add" />`,
      errors: [{ message }],
    },
  ],
});
