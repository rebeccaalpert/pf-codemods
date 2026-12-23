const ruleTester = require("../../ruletester");
import * as rule from "./feltButton-replace-isDanger-with-status";

const message =
  "The isDanger prop is now expressed via status={FeltButtonStatus.danger} on FeltButton.";

ruleTester.run("feltButton-replace-isDanger-with-status", rule, {
  valid: [
    // Not imported from @rh-felt/react-core.
    {
      code: `import { FeltButton } from '@rh-felt/react-styles'; <FeltButton isDanger />`,
    },
    // No import at all.
    {
      code: `<FeltButton isDanger />`,
    },
    // No isDanger prop.
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="secondary">X</FeltButton>`,
    },
  ],
  invalid: [
    // isDanger on a secondary button → keep variant, add status + import.
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton variant="secondary" isDanger>Delete</FeltButton>`,
      output: `import { FeltButton, FeltButtonStatus } from '@rh-felt/react-core'; <FeltButton variant="secondary" status={FeltButtonStatus.danger}>Delete</FeltButton>`,
      errors: [
        { message: `add missing imports FeltButtonStatus from @rh-felt/react-core` },
        { message },
      ],
    },
    // Enum already imported → replace only.
    {
      code: `import { FeltButton, FeltButtonStatus } from '@rh-felt/react-core'; <FeltButton isDanger />`,
      output: `import { FeltButton, FeltButtonStatus } from '@rh-felt/react-core'; <FeltButton status={FeltButtonStatus.danger} />`,
      errors: [{ message }],
    },
    // isDanger={false} → remove the prop, no status, no import.
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton isDanger={false}>Cancel</FeltButton>`,
      output: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton>Cancel</FeltButton>`,
      errors: [{ message }],
    },
    // status already present → drop isDanger (author's status wins).
    {
      code: `import { FeltButton, FeltButtonStatus } from '@rh-felt/react-core'; <FeltButton isDanger status={FeltButtonStatus.warning}>X</FeltButton>`,
      output: `import { FeltButton, FeltButtonStatus } from '@rh-felt/react-core'; <FeltButton status={FeltButtonStatus.warning}>X</FeltButton>`,
      errors: [{ message }],
    },
    // Non-static value → report only, no fix.
    {
      code: `import { FeltButton } from '@rh-felt/react-core'; <FeltButton isDanger={props.danger} />`,
      output: null,
      errors: [{ message }],
    },
  ],
});
