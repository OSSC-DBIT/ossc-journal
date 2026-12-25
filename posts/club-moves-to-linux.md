A month ago, most of our club quietly changed operating systems. No announcement, no mandate, just one person switching, then another, then a group chat full of screenshots. By the end of it, most of our ten core members had moved from Windows to Linux.

Here is how that went, who ended up running what, and the one thing that tied it all together.

## The move

It started the way these things usually do: one of us got tired of fighting their laptop and installed Linux. Then the screenshots started. A clean desktop here, a faster boot there, a tiling layout that made everyone else's windows look clumsy. Curiosity turned into a weekend project, and the weekend project turned into a small migration.

We did not all land in the same place, and that was the fun of it. Everyone picked the distribution that fit how they work.

## Who runs what

Out of our ten core members, this is where everyone landed:

- **3 on Fedora** (with KDE Plasma), the comfortable, modern middle ground.
- **2 on Kali Linux**, because they live in security tooling and wanted it native.
- **1 on Arch** (the KDE flavour), for the person who enjoys building things up from the base.
- **1 on Omarchy**, a beautifully opinionated Arch setup, for someone who wanted it to look right out of the box.
- **2 still on Windows**, holding the line (for now).
- **1 on a Mac**, who has been running Fedora in a virtual machine since long before the rest of us switched.

So that is seven of us on Linux as a daily driver, an eighth running it in a VM, and two holdouts we are slowly working on.

## One desktop, many distros

Here is the part we are proud of. Even though we scattered across Fedora, Kali, Arch and Omarchy, our desktops all look and feel like the same machine. That is on purpose.

Every one of us on Linux runs **Hyprland**, a modern tiling window manager, on top of the **Caelestia** shell. The whole setup, the configuration, the keybindings, the look, the little quality-of-life tools, is kept in one shared, open-source repository that I built and maintain:

[**github.com/mithun50/fedora-hyprland-dotfiles**](https://github.com/mithun50/fedora-hyprland-dotfiles)

It began as a Fedora setup, but it grew. There is an install script that rebuilds a machine from a fresh install, and it already supports Kali too, so our security folks get the exact same desktop. New member joins, runs one script, and their laptop feels like everyone else's: same shortcuts, same workflow, same polish. When we improve the config, everyone gets the improvement.

That is the quiet magic of it. We are all free to pick our own distribution, and we still share one desktop.

## The holdouts

We will be honest: not everyone jumped. Two of us are still on Windows, and we are not going to pretend that is a crime. And yes, one of us is on a Mac, but he hardly counts as a holdout: he was running Fedora in a virtual machine long before the rest of us made the move.

If you are one of our two holdouts reading this: the water is warm, and we already wrote the install script for you.

## Try it yourself

The best part of doing this as a club is that none of it is locked away. The dotfiles are open source. If you want to try the same desktop, on Fedora or Kali, the repository has everything, including the one-command install.

- The setup we all share: [github.com/mithun50/fedora-hyprland-dotfiles](https://github.com/mithun50/fedora-hyprland-dotfiles)

Ten people, four distributions, one desktop, and a club that now mostly runs on Linux. Build. Break. Contribute.

## Acknowledgements

We are sincerely grateful to [Dr. Dheeraj D](https://github.com/dijju), Convener of OSSC, and [Mr. Bharath A](https://github.com/Bharatha375), Faculty Coordinator of OSSC, for their immersive guidance and constant support. Thank you for giving our club the space to experiment, break things, and learn in the open.
