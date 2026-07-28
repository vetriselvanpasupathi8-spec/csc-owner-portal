export const PAGINATION_LIMIT = 1000;

export const IMAGE_BASE_URL = "https://storage.googleapis.com";

export const DEFAULT_TOURNAMENT_DETAILS = {
  tournamentType: "singleSport",
  tournamentFormat: "knockout",
  numberOfTeamsAllowed: null,
  numberOfTeamsInGroup: null,
  totalNumberOfGroups: null,
  teamsQualifyForKnockout: null,
};

export const DEFAULT_LEAGUE_DETAILS = {
  leagueType: "singleSport",
  leagueFormat: "knockout",
  numberOfTeamsInGroupLeague: null,
  totalNumberOfGroupsLeague: null,
  individualRegistrationAllowed: false,
  teamRegistrationAllowed: false,
  playersAuction: false,
};

export const DEFAULT_WEEKEND_GAME_DETAILS = {
  eventId: null,
  slotDate: null,
  slotTiming: "",
  numberOfSlots: null,
  slotStartTiming: "",
  slotEndTiming: "",
  opponentSelection: false,
};

export const formatePhoneNumber = (phone) => {
  return `+91 (${phone})`;
};

export const formateDate = (date) => {
  const options = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  const formattedDate = new Date(date).toLocaleDateString("en-US", options);
  const formatted = formattedDate.replace(",", " ").replace(" at ", " ");

  return <span className="whitespace-nowrap">{formatted}</span>;
};
