import bcrypt from "bcrypt";

export const checkSnippetAccess = async (req, res, next) => {
  try {
    const snippet = req.snippet;

    /*
    EXPIRY CHECK
    */

    if (snippet.expiresAt && snippet.expiresAt < new Date()) {
      return res.status(410).json({
        message: "Snippet expired",
      });
    }

    /*
    VIEW LIMIT CHECK
    */

    if (snippet.maxViews && snippet.views >= snippet.maxViews) {
      return res.status(410).json({
        message: "Snippet view limit exceeded",
      });
    }

    /*
    PRIVATE ACCESS
    */

    if (snippet.visibility === "private") {
      const password = req.body.password || req.query.password;

      if (!password) {
        return res.status(401).json({
          message: "Password required",
        });
      }

      const isMatch = await bcrypt.compare(password, snippet.passwordHash);

      if (!isMatch) {
        return res.status(403).json({
          message: "Incorrect password",
        });
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};