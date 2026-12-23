const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-isBlock-with-display";

const message = `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`;
const conflictMessage = `isBlock maps to display={ButtonDisplay.block}, which conflicts with another prop on this Button that maps to display={ButtonDisplay.inline}. Migrate this Button manually.`;

ruleTester.run("button-replace-isBlock-with-display", rule, {
  valid: [
    {
      code: `import { Button } from '@rh-felt/react-styles'; <Button isBlock />`,
    },
    {
      code: `<Button isBlock />`,
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>`,
    },
    // a comment mentioning the enum must not trigger the import fallback
    {
      code: `import { Button } from '@rh-felt/react-core'; // ButtonDisplay.`,
    },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock>Save</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.block}>Save</Button>`,
      errors: [
        { message: `add missing imports ButtonDisplay from @rh-felt/react-core` },
        { message },
      ],
    },
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button isBlock />`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.block} />`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock={false}>Save</Button>`,
      output: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button isBlock display={ButtonDisplay.inline}>Save</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.inline}>Save</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock={props.block} />`,
      output: null,
      errors: [{ message }],
    },
    // an aliased enum import is used as-is instead of the canonical name
    {
      code: `import { Button, ButtonDisplay as BD } from '@rh-felt/react-core'; <Button isBlock>Save</Button>`,
      output: `import { Button, ButtonDisplay as BD } from '@rh-felt/react-core'; <Button display={BD.block}>Save</Button>`,
      errors: [{ message }],
    },
    // conflicting display values (block vs inline) are left for manual migration
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="link" isBlock>Learn more</Button>`,
      output: null,
      errors: [{ message: conflictMessage }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isInline isBlock>Submit</Button>`,
      output: null,
      errors: [{ message: conflictMessage }],
    },
  ],
});
