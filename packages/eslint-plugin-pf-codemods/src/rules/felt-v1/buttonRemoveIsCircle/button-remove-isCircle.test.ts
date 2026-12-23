const ruleTester = require("../../ruletester");
import * as rule from "./button-remove-isCircle";

const message = `isCircle is no longer needed on Button. Icon-only buttons are rendered round automatically.`;

ruleTester.run("button-remove-isCircle", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label="Add" />` },
    { code: `<Button isCircle />` },
    { code: `import { Button } from '@rh-felt/react-styles'; <Button isCircle icon={<Icon />} />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle icon={<Icon />} aria-label="Add" />`,
      output: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label="Add" />`,
      errors: [{ message }],
    },
    // isCircle as the only attribute doesn't leave a double space behind
    {
      code: `import { Button } from '@rh-felt/react-core'; render(<Button isCircle />)`,
      output: `import { Button } from '@rh-felt/react-core'; render(<Button />)`,
      errors: [{ message }],
    },
    // isCircle={false} is removed as well
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle={false} icon={<Icon />} aria-label="Add" />`,
      output: `import { Button } from '@rh-felt/react-core'; <Button icon={<Icon />} aria-label="Add" />`,
      errors: [{ message }],
    },
    // buttons with content still get the prop removed (the shape change is
    // flagged by button-warn-isCircle-with-content)
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isCircle>Save</Button>`,
      output: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>`,
      errors: [{ message }],
    },
  ],
});
