const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-isInline-with-display";

const message =
  "isInline prop is no longer supported on Button. Use display={ButtonDisplay.inline} instead.";

ruleTester.run("button-replace-isInline-with-display", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button isInline />` },
    { code: `<Button isInline />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button>X</Button>` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isInline>X</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.inline}>X</Button>`,
      errors: [
        { message: `add missing imports ButtonDisplay from @rh-felt/react-core` },
        { message },
      ],
    },
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button isInline={false}>X</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button>X</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isInline={props.inline} />`,
      output: null,
      errors: [{ message }],
    },
  ],
});
