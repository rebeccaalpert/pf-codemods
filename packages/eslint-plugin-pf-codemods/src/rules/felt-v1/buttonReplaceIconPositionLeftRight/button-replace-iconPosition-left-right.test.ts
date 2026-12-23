const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-iconPosition-left-right";

const message = `iconPosition values "left" and "right" are not supported on Button. Use "start" and "end".`;

ruleTester.run("button-replace-iconPosition-left-right", rule, {
  valid: [
    { code: `import { Button } from '@rh-felt/react-styles'; <Button iconPosition="left" />` },
    { code: `<Button iconPosition="left" />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button iconPosition="start" />` },
    { code: `import { Button } from '@rh-felt/react-core'; <Button iconPosition="end" />` },
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button iconPosition="left" />`,
      output: `import { Button } from '@rh-felt/react-core'; <Button iconPosition="start" />`,
      errors: [{ message }],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button iconPosition="right" />`,
      output: `import { Button } from '@rh-felt/react-core'; <Button iconPosition="end" />`,
      errors: [{ message }],
    },
  ],
});
