#!/usr/bin/env bash
# Configuración base de un servidor nuevo (Ubuntu 24.04, usuario `ubuntu` con sudo y clave SSH ya instalada).
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
APT="apt-get -y -o DPkg::Lock::Timeout=300 -o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold"
. /etc/os-release
$APT update
$APT install ca-certificates curl gnupg git rsync ufw fail2ban unattended-upgrades python3-systemd
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --batch --yes --dearmor -o /etc/apt/keyrings/caddy.gpg
chmod a+r /etc/apt/keyrings/*
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $VERSION_CODENAME stable" > /etc/apt/sources.list.d/docker.list
echo "deb [signed-by=/etc/apt/keyrings/caddy.gpg] https://dl.cloudsmith.io/public/caddy/stable/deb/debian any-version main" > /etc/apt/sources.list.d/caddy.list
$APT update
$APT --with-new-pkgs upgrade   # incluye kernels nuevos; reiniciar al terminar
$APT install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin caddy

# SSH: 00- va primero porque sshd usa el primer valor que encuentra
cat > /etc/ssh/sshd_config.d/00-theliving.conf <<'C'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
PubkeyAuthentication yes
MaxAuthTries 4
X11Forwarding no
C
sshd -t
systemctl reload ssh || systemctl restart ssh

ufw default deny incoming; ufw default allow outgoing
ufw allow 22/tcp; ufw allow 80/tcp; ufw allow 443/tcp; ufw allow 443/udp
ufw --force enable

cat > /etc/fail2ban/jail.d/theliving.local <<'C'
[sshd]
enabled = true
backend = systemd
maxretry = 5
findtime = 10m
bantime = 1h
C
systemctl enable fail2ban; systemctl restart fail2ban

cat > /etc/apt/apt.conf.d/20auto-upgrades <<'C'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
C

if [ ! -f /swapfile ]; then fallocate -l 2G /swapfile; chmod 600 /swapfile; mkswap /swapfile; swapon /swapfile; echo '/swapfile none swap sw 0 0' >> /etc/fstab; fi
systemctl enable --now docker caddy

# Usuario de la aplicación: despliega y maneja Docker, sin sudo. Entra con las mismas claves que `ubuntu`.
id theliving >/dev/null 2>&1 || adduser --disabled-password --gecos '' theliving
usermod -aG docker theliving
install -d -o theliving -g theliving -m 0700 /home/theliving/.ssh
[ -s /home/theliving/.ssh/authorized_keys ] || install -o theliving -g theliving -m 0600 /home/ubuntu/.ssh/authorized_keys /home/theliving/.ssh/authorized_keys
chmod 0750 /home/theliving
echo SETUP-OK
