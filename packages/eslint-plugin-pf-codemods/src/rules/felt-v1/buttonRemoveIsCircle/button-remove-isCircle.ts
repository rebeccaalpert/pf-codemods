import { renameProps } from "../../helpers";

// https://github.com/patternfly/patternfly-react/pull/12743
module.exports = {
  meta: { fixable: "code" },
  create: renameProps(
    {
      Button: {
        isCircle: {
          newName: "",
          message:
            "isCircle is no longer needed on Button. Icon-only buttons are rendered round automatically.",
        },
      },
    },
    "@rh-felt/react-core"
  ),
};
