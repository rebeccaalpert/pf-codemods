const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-isDanger-with-status";

const message =
  "The isDanger prop is now expressed via status={ButtonStatus.danger} on Button.";

ruleTester.run("button-replace-isDanger-with-status", rule, {
  valid: [
    {
      code: `import { Button } from '@rh-felt/react-styles'; <Button isDanger />`,
    },
    {
      code: `<Button isDanger />`,
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="secondary">X</Button>`,
    },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="secondary" isDanger>Delete</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button variant="secondary" status={ButtonStatus.danger}>Delete</Button>`,
      errors: [
        { message: `add missing imports ButtonStatus from @rh-felt/react-core` },
        { message },
      ],
    },
    {
      code: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button isDanger />`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.danger} />`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isDanger={false}>Cancel</Button>`,
      output: `import { Button } from '@rh-felt/react-core'; <Button>Cancel</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button isDanger status={ButtonStatus.warning}>X</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.warning}>X</Button>`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isDanger={props.danger} />`,
      output: null,
      errors: [{ message }],
    },
  ],
});
