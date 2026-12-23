const ruleTester = require("../../ruletester");
import * as rule from "./button-replace-isBlock-with-display";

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
  ],
  invalid: [
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock>Save</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.block}>Save</Button>`,
      errors: [
        { message: `add missing imports ButtonDisplay from @rh-felt/react-core` },
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button isBlock />`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.block} />`,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock={false}>Save</Button>`,
      output: `import { Button } from '@rh-felt/react-core'; <Button>Save</Button>`,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    {
      code: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button isBlock display={ButtonDisplay.inline}>Save</Button>`,
      output: `import { Button, ButtonDisplay } from '@rh-felt/react-core'; <Button display={ButtonDisplay.inline}>Save</Button>`,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
    {
      code: `import { Button } from '@rh-felt/react-core'; <Button isBlock={props.block} />`,
      output: null,
      errors: [
        {
          message: `isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.`,
        },
      ],
    },
  ],
});
