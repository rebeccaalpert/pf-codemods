const ruleTester = require("../../ruletester");
import * as rule from "./replace-react-core-with-felt";

const message =
  'Felt replaces @patternfly/react-core. Update imports to use "@rh-felt/react-core" instead.';

ruleTester.run("replace-react-core-with-felt", rule, {
  valid: [
    { code: `import { Button } from "@rh-felt/react-core";` },
    { code: `import { CloseIcon } from "@patternfly/react-icons";` },
    // subpaths outside of dist/components/helpers are not matched
    { code: `import { MenuItem } from "@patternfly/react-core/deprecated";` },
    { code: `const foo = "bar";` },
  ],
  invalid: [
    {
      code: `import { Button } from "@patternfly/react-core";`,
      output: `import { Button } from "@rh-felt/react-core";`,
      errors: [{ message }],
    },
    {
      code: `import Button from "@patternfly/react-core/dist/esm/components/Button";`,
      output: `import Button from "@rh-felt/react-core/dist/esm/components/Button";`,
      errors: [{ message }],
    },
    {
      code: `export { Button } from "@patternfly/react-core";`,
      output: `export { Button } from "@rh-felt/react-core";`,
      errors: [{ message }],
    },
  ],
});
