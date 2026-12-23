const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-danger-warning-variant-with-status";

const message =
  'The "danger" and "warning" variants are now expressed via the status prop (ButtonStatus) on Button.';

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
  ],
});
