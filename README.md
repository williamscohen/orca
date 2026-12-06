# Feishu connector visual proof

Evidence images for `stablyai/orca#58329` (Feishu connector).

- `before-7fcb/`: fixture captures from upstream/main `7fcb2b240877` (search and connector list before the change), light/dark.
- `final-pr/`: fixture captures of the final connector UI, light/dark. The fixture uses a fake Feishu service; the QR code is synthetic.
- `owner-real-2026-12-06/`: real Feishu captures supplied by the Owner. 01–06 are the real Orca setup UI (03 blurs the QR; 04 leaves credential fields empty); 07–08 are the real Feishu DM showing the `OnIt` reaction while processing and its removal after the final reply. The display name in 08 is replaced with `member`.

These images are hosted on this separate evidence branch so they can be linked from the PR conversation without adding binary files to the pull request's tree or diff.
