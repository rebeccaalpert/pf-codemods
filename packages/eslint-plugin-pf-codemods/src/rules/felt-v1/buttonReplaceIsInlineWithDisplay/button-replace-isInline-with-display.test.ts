const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-isInline-with-display";

const message =
  "isInline prop is no longer supported on Button. Use display={ButtonDisplay.inline} instead.";
const conflictMessage =
  'isInline maps to display={ButtonDisplay.inline}, which conflicts with the isBlock prop (display={ButtonDisplay.block}) on this Button. Migrate this Button manually.';

ruleTester.run("button-replace-isInline-with-display", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button isInline />` },
    { code: `<Button isInline />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button>X</Button>` },
    // a comment mentioning the enum must not trigger the import fallback
    { code: `import { Button } from '@rh-felt/react-core'; // ButtonDisplay.` },
  ],
  invalid: [
    // a local variable named like the enum must not get an import added
    {
      code: `import { Button } from '@rh-felt/react-core'; const ButtonDisplay = {}; <Button isInline={ButtonDisplay.someFlag} />`,
      output: null,
      errors: [{ message }],
    },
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
    // an aliased enum import is used as-is instead of the canonical name
    {
      code: `import { Button, ButtonDisplay as ButtonDisplayEnum } from '@rh-felt/react-core'; <Button isInline>X</Button>`,
      output: `import { Button, ButtonDisplay as ButtonDisplayEnum } from '@rh-felt/react-core'; <Button display={ButtonDisplayEnum.inline}>X</Button>`,
      errors: [{ message }],
    },
    // variant="link" is rewritten to display by button-replace-plain-link-variant,
    // so this rule just removes isInline (no duplicate display prop)
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button variant="link" isInline>Learn more</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button variant="link">Learn more</Button>`,
      errors: [{ message }],
    },
    // conflicting display values (inline vs block) are left for manual migration
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isInline isBlock>Submit</Button>`,
      output: null,
      errors: [{ message: conflictMessage }],
    },
  ],
});
