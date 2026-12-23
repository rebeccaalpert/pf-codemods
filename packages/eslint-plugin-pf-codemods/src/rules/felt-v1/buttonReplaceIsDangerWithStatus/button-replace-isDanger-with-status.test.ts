const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-isDanger-with-status";

const message =
  "The isDanger prop is now expressed via status={ButtonStatus.danger} on Button.";

ruleTester.run("button-replace-isDanger-with-status", rule, {
  valid: [
    // Not imported from @rh-felt/react-core.
    {
      code: `import { Button } from '@rh-felt/react-styles'; <Button isDanger />`,
    },
    // No import at all.
    {
      code: `<Button isDanger />`,
    },
    // No isDanger prop.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="secondary">X</Button>`,
    },
  ],
  invalid: [
    // isDanger on a secondary button → keep variant, add status + import.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button variant="secondary" isDanger>Delete</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button variant="secondary" status={ButtonStatus.danger}>Delete</Button>`,
      errors: [
        { message: `add missing imports ButtonStatus from @rh-felt/react-core` },
        { message },
      ],
    },
    // Enum already imported → replace only.
    {
      code: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button isDanger />`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.danger} />`,
      errors: [{ message }],
    },
    // isDanger={false} → remove the prop, no status, no import.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isDanger={false}>Cancel</Button>`,
      output: `import { Button } from '@rh-felt/react-core'; <Button>Cancel</Button>`,
      errors: [{ message }],
    },
    // status already present → drop isDanger (author's status wins).
    {
      code: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button isDanger status={ButtonStatus.warning}>X</Button>`,
      output: `import { Button, ButtonStatus } from '@rh-felt/react-core'; <Button status={ButtonStatus.warning}>X</Button>`,
      errors: [{ message }],
    },
    // Non-static value → report only, no fix.
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isDanger={props.danger} />`,
      output: null,
      errors: [{ message }],
    },
  ],
});
