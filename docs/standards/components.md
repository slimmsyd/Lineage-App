# Component catalog

## Why this file

So the project has **one list of UI pieces**, even when the list is still
empty. Agents (and future you) default to inventing a new button every
session. The first component you add gets logged here; the next session
must reuse or extend it.

**How it helps:** Stops four almost-identical buttons, wrappers, and
modals. Query: "What buttons exist?" / "Should I make a new modal?" /
"What do I reuse for a primary CTA?"

**Check this file before creating a new component.** Prefer extending an
entry over inventing a near-duplicate.

---

## Catalog

Product UI lives in `frontend/components/`. Stock primitives live in
`frontend/components/ui/` (shadcn/ui on Radix). Check both before adding
a file.

| Component | Path | Props | Purpose | Prefer when |
|---|---|---|---|---|
| Button | `frontend/components/ui/button.tsx` | `variant` (`default`, `destructive`, `outline`, `secondary`, `ghost`, `link`), `size` (`default`, `sm`, `lg`, `icon`), `asChild`, button attributes | Primary CTA and every other button | Any clickable control. `default` for the main action, `outline` / `ghost` for secondary, `destructive` for delete |
| Dialog | `frontend/components/ui/dialog.tsx` | Radix dialog parts (`Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`) | Modal shell | Any new modal. Feature dialogs below already wrap this |
| AlertDialog | `frontend/components/ui/alert-dialog.tsx` | Radix alert-dialog parts | Confirm / cancel that must be acknowledged | Destructive or irreversible confirms |
| Input | `frontend/components/ui/input.tsx` | input attributes + `className` | Text field | Forms. Pair with `Label` and `Textarea` from the same folder |
| Spinner | `frontend/components/ui/spinner.tsx` | `size` (default 40) | Inline loading mark | Small wait states. Full-screen waits use `LoadingScreen` |
| InviteMemberDialog | `frontend/components/InviteMemberDialog.tsx` | `workspaceId`, `onInviteSent?`, `triggerButton?` | Email a workspace invitation | Inviting someone into a workspace |
| AcceptInvitationDialog | `frontend/components/AcceptInvitationDialog.tsx` | `isOpen`, `onClose`, `invitation` (`token`, `workspace`, `inviter`), `userId`, `userEmail` | Accept a pending invite | Invite-accept flow |
| CreateWorkspaceDialog | `frontend/components/CreateWorkspaceDialog.tsx` | `onWorkspaceCreated`, `onClose?`, `open?`, `triggerButton?` | Name and create a workspace | New family workspace |
| ImageDetailDialog | `frontend/components/ImageDetailDialog.tsx` | `isOpen`, `onClose`, `image` (id, url, filename, uploadDate, contentType, uploadedBy, metadata) | Memory / photo detail | Opening one stored image |
| SupportTicketModal | `frontend/components/support-ticket-modal.tsx` | `isOpen`, `onClose` | Support request | Help from the dashboard sidebar |
| DashboardSidebar | `frontend/components/DashboardSidebar.tsx` | `activePage?`, `onNavigate?`, `userName?`, `userAvatar?`, `rewardPoints?` (see `frontend/types/user.ts`) | App navigation | Signed-in chrome |
| RightDashboard | `frontend/components/RightDashboard.tsx` | `userName`, `userAvatar`, `userRole`, `familyMemberCount`, `onInvite`, `onSendMessage` | Dashboard side panel | The existing dashboard rail. File is already over the 1,000-line ceiling; extend by splitting, not by growing it |
| SettingsLayout | `frontend/components/SettingsLayout.tsx` | `isCurrentUser`, `userName`, `isEditMode`, `isLoading`, `hasChanges`, `onEdit`, `onCancel`, `onSave`, `onNavigate`, `children` | Settings page frame | Settings screens |
| Navbar | `frontend/components/navbar.tsx` | none | Marketing / public header | Public pages |
| NavWrapper | `frontend/components/nav-wrapper.tsx` | none | Chooses whether the public nav renders | Layout, not a new header |
| Footer | `frontend/components/footer.tsx` | none | Public footer | Public pages |
| FooterWrapper | `frontend/components/footer-wrapper.tsx` | none | Chooses whether the footer renders | Layout |
| FamilyTree | `frontend/components/FamilyTree.tsx` | `currentPage`, `onNodeClick`, `className?`, `userProfileImage?` | Force-directed family graph | Interactive tree on family pages |
| FamilyList | `frontend/components/FamilyList.tsx` | `currentPage`, `onNodeClick`, `className?`, `userProfileImage?` | Same family data as a list | List view of the tree |
| TraditionalTree | `frontend/components/TraditionalTree.tsx` | `members`, `relationships`, `currentMember`, `onMemberClick`, `className?` | Pedigree-style tree | Only when the caller already has member and relationship arrays. Do not add a third graph |
| AgeGroupView | `frontend/components/AgeGroupView.tsx` | `currentPage`, `onNodeClick`, `className?`, `userProfileImage?` | Family grouped by age | Age layout of the same tree data |
| HopfieldNetwork | `frontend/components/HopfieldNetwork.tsx` | none (default export) | Decorative D3 network | Marketing visual only. Not a family tree |
| PinataImage | `frontend/components/PinataImage.tsx` | `src`, `alt`, `className?`, `initialAuthUrl?`, `width?`, `height?`, `priority?`, `onLoadingChange?` | Image that refreshes a Pinata URL | IPFS / Pinata media |
| ArweaveWalletConnect | `frontend/components/ArweaveWalletConnect.tsx` | `onConnect` (address + keyfile) | Upload a local Arweave keyfile | Connecting a user wallet in the browser. Never log or store the keyfile in a new place |
| WorkspaceNameEditor | `frontend/components/workspace-name-editor.tsx` | `workspaceId`, `initialName`, `isAdmin`, `onUpdate?` | Inline rename for admins | Renaming the current workspace |
| LoadingScreen | `frontend/components/LoadingScreen.tsx` | none | Full-screen loading | Route-level waits |
| ModeToggle | `frontend/components/mode-toggle.tsx` | none | Light / dark switch | Theme control. Uses `next-themes` |
| ThemeProvider | `frontend/components/theme-provider.tsx` | `children` plus `next-themes` provider props | Theme context | Root layout only |
| AuthProvider | `frontend/components/providers/session-provider.tsx` | `children` | NextAuth `SessionProvider` | Root layout only |
| ChatPopup | `frontend/components/chat-popup.tsx` | none | Chat overlay | The existing chat entry. AI replies stay unconfigured until `frontend/lib/ai/` has a provider |
| CradleToGravePopup | `frontend/components/cradle-to-grave-popup.tsx` | `showCradleToGravePopup`, `setShowCradleToGravePopup` | Life-span story prompt | That existing flow |
| FAQ | `frontend/components/faq.tsx` | none | Marketing FAQ | Public FAQ block |
| GetStarted | `frontend/components/getstarted.tsx` | none | Marketing CTA section | Landing page |
| SalesVideo | `frontend/components/salesVideo.tsx` | none | Marketing video | Landing page. Source is a fixed IPFS URL |

### Stock primitives

Every other file in `frontend/components/ui/` is a shadcn/ui primitive
(accordion, alert, aspect-ratio, avatar, badge, breadcrumb, calendar,
card, carousel, chart, checkbox, collapsible, command, context-menu,
drawer, dropdown-menu, form, hover-card, input-otp, label, menubar,
navigation-menu, pagination, popover, progress, radio-group, resizable,
scroll-area, select, separator, sheet, skeleton, slider, switch, table,
tabs, textarea, toast, toaster, toggle, toggle-group, tooltip, sonner).
Props are the Radix props for that primitive plus `className`. Reuse the
file. Do not add a second wrapper with a new name.

`frontend/components/ui/use-toast.ts` and `frontend/hooks/use-toast.ts`
are the shadcn toast hook, duplicated. See redundancy below.

---

## Known redundancy — do not add more

| Duplicate | Why it exists | Use instead |
|---|---|---|
| `Popup` (`frontend/components/ui/popup.tsx`) and `ConfirmPopup` (`frontend/components/ui/confirm-popup.tsx`) | Hand-rolled overlays with hardcoded colors | `Dialog` for messages, `AlertDialog` for confirms |
| Three toast stacks: `sonner` (mounted in `frontend/app/layout.tsx`), shadcn `use-toast` / `Toaster`, and `react-hot-toast` | Added in different screens | `sonner` (`toast` from `sonner`). Do not import `react-hot-toast` or add a fourth toaster |
| `FamilyTree`, `FamilyList`, `TraditionalTree`, `AgeGroupView` | Four views of family data | Pick the view that matches the layout. Do not add another tree component |
| `HopfieldNetwork` | Unrelated D3 demo on marketing pages | Not a substitute for `FamilyTree` |
