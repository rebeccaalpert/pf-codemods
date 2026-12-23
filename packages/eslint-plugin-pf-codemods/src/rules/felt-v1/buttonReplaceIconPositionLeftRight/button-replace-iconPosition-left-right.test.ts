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
    // an expression container around the literal is fixed as well
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button iconPosition={"right"}>Back</Button>`,
      output: `import { Button } from '@rh-felt/react-core'; <Button iconPosition="end">Back</Button>`,
      errors: [{ message }],
    },
    // a shared variable's declaration is never rewritten; only the attribute is
    {
      code: `import { Button } from '@rh-felt/react-core'; const pos = "left"; const el = <><div align={pos} /><Button iconPosition={pos} /></>;`,
      output: `import { Button } from '@rh-felt/react-core'; const pos = "left"; const el = <><div align={pos} /><Button iconPosition="start" /></>;`,
      errors: [{ message }],
    },
  ],
});
