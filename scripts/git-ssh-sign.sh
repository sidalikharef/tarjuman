#!/usr/bin/env bash
export SSH_ASKPASS_REQUIRE=never
export SSH_ASKPASS=
export DISPLAY=
exec /usr/bin/ssh-keygen "$@"
