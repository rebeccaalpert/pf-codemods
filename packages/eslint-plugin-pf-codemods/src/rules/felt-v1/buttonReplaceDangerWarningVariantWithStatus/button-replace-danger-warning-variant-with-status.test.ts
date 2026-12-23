const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-danger-warning-variant-with-status";

const message =
  'The "danger" and "warning" variants are now expressed via the status prop (ButtonStatus) on Button.';
const conflictMessage =
  'The "warning" variant maps to status={ButtonStatus.warning}, which conflicts with the isDanger prop (status={ButtonStatus.danger}) on this Button. Migrate this Button manually.';

ruleTester.run("button-replace-danger-warning-variant-with-status", rule, {
  valid: [
    {
      code: `import { Button } from '@rh-felt/react-styles'; <Button variant="danger" />`,
    },
    {
      code: `<Button variant="warning" />`,
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="primary">X</Button>`,
    },
    // a comment mentioning the enum must not trigger the import fallback
    {
      code: `import { Button } from '@rh-felt/react-core'; // ButtonStatus.`,
    },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="danger">Delete</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.danger}>Delete</Button>`,
      errors: [
        { message: `add missing imports ButtonStatus from @rh-felt/react-core` },
        { message },
      ],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="warning">Proceed</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.warning}>Proceed</Button>`,
      errors: [
        { message: `add missing imports ButtonStatus from @rh-felt/react-core` },
        { message },
      ],
    },
    {
      code: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button variant="danger">Delete</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.danger}>Delete</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button variant="danger" status={ButtonStatus.warning}>X</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.warning}>X</Button>`,
      errors: [{ message }],
    },
    // an aliased enum import is used as-is instead of the canonical name
    {
      code: `import { Button, ButtonStatus as Status } from '@rh-felt/react-core'; <Button variant="danger">Delete</Button>`,
      output: `import { Button, ButtonStatus as Status } from '@rh-felt/react-core'; <Button status={Status.danger}>Delete</Button>`,
      errors: [{ message }],
    },
    // variant="danger" + isDanger both map to ButtonStatus.danger: this rule
    // writes status, the isDanger rule removes its prop
    {
      code: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button variant="danger" isDanger>Delete</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.danger} isDanger>Delete</Button>`,
      errors: [{ message }],
    },
    // conflicting status values (warning vs danger) are left for manual migration
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="warning" isDanger>Proceed</Button>`,
      output: null,
      errors: [{ message: conflictMessage }],
    },
  ],
});
