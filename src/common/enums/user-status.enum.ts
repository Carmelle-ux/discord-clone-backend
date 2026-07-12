export enum UserStatusEnum {
  ONLINE = 'online',
  IDLE = 'idle',
  DO_NOT_DISTURB = 'do_not_disturb',
  OFFLINE = 'offline',
}

export function getUserStatusLabel(status: UserStatusEnum): string {
  switch (status) {
    case UserStatusEnum.ONLINE:
      return 'En ligne';
    case UserStatusEnum.IDLE:
      return 'Inactif';
    case UserStatusEnum.DO_NOT_DISTURB:
      return 'Ne pas déranger';
    case UserStatusEnum.OFFLINE:
      return 'Hors ligne';
    default:
      return 'Statut inconnu';
  }
}
