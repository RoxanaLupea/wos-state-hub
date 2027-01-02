import { festivePattern } from './ui/festive-patterns';
import { closeInbox, inboxPage, inboxWindow, openInboxWindow, type InboxContext } from './ui/inbox.ts';
import { prepClick, prepCloseLayer, prepControls, prepOpenLayers, prepPage, type PrepSource } from './ui/svs-prep.ts';
import { bugReportClick, bugReportPop, bugReportsWaiting, type BugData } from './ui/bug-report.ts';
import type { BugMessageRow, BugReportRow } from './data/bug-reports.ts';
import type { NoticeRow, PrepApplicationRow, PrepConfirmedRow, PrepRejectedRow, PrepSettingsRow } from './data/svs-prep.ts';
import './ui/tokens.css';
import { hiveCarries, hiveMapPage, type MapCity } from './ui/hive-map.ts';
import './ui/layout.css';
import { fitMapNames, matchRulesToMap, placeSpotCard } from './ui/battle-map.ts';
import { applyMapViews, watchMapPanZoom } from './ui/map-pan-zoom.ts';
import { readNicknamesOnce } from './data/nicknames.ts';
import { nicknameClick, nicknameKey, nicknameTyping, setNicknameRedraw } from './ui/nickname-field.ts';
import { watchSheetDrags } from './ui/sheet-drag.ts';
import {
  allianceById, allianceFamilyOf, allianceTag, alliancesStillHere, inAllianceOrder, loadAlliances, rememberAlliances, rememberPlaceAlliances,
  type Alliance, addAllianceByTag } from './data/alliances.ts';
import {
  loadFortAssignments, loadRallyLeads, loadBuffAllocations,
  type FortAssignment, type RallyLead, type BuffAllocation
} from './data/forts.ts';
import { escapeForPage } from './ui/escape.ts';
import { watchBrokenPictures } from './ui/broken-picture.ts';
import { battleDayOf, phaseOf, seasonNumberOf, seasonStartFor, FORT_PHASES, SHARED_WITH_STATE } from './calendar/fort-season.ts';
import { placeColour, rankMore, rankPill, fortressBoard, leadBuffsCard, seasonPlanPage, seasonTable, phoneSeasonPanels, choiceChip, type InPlaceEditing, type SeasonTableOptions } from './ui/fortress.ts';
import { CANCEL_ICON, SAVE_ICON, privateChoice } from './ui/battle-common.ts';
import { fortLeadsPage, LEADS_ADD_SEARCH } from './ui/fort-leads.ts';
import {
  readFortDrafts, startFortDraft, setFortDraftEntry, setFortDraftPlaces, shareFortDraft, deleteFortDraft, publishFortDraft, renameFortDraft, type FortDraft,
  type FortDraftEntry
} from './data/fort-drafts.ts';
import { loadGenerationsOfState, loadTransferDates, loadTransferGroups } from './data/transfer-groups.ts';
import { generationOnDay, setFortRewardsGeneration, setGenerationSteps } from './data/heroes.ts';
import {
  loadTransfers, loadInvites, currentTransferDate, changeTransfer, type Transfer, type Invite
} from './data/transfer-invites.ts';
import {
  invitesPage, recordsPage, handleInvitesClick, handleInvitesInput, stepTransfer, invitesMayLeave, startInviteDrag,
  moveInviteDrag, endInviteDrag, afterInvitesDrawn, inviteDragActive, invitesOverlayCount, closeInvitesOverlays, onComputer,
  invitesRowActions,
  type InvitesContext
} from './ui/invites-page.ts';
import { setCurrentPlayers, currentName, currentAvatar } from './data/current-players.ts';
import { handlePlayerSearchInput, handlePlayerSearchClick, handlePlayerSearchKeys, forgetPlayerSearch, playerSearchChoice, playerSearchField, type FoundPlayer, type PlayerSources } from './ui/player-search.ts';
import { ADD_ICON, allianceTagPill, TICK } from './ui/invite-row.ts';
import svsSeed from '../seed/svs-results.json';
import sunfireSeed from '../seed/sunfire-results.json';
import { layoutPredictions } from './ui/layout-predictions.ts';
import {
  bigGroupsOf, followsOf, groupOfState,
  type TransferFollows, type TransferGroup
} from './data/transfer-rules.ts';
import {
  predictionsPage, predictionsControls, wayBackTab, wordChoice, type PredictionsOptions
} from './ui/predictions.ts';
import { statePage } from './ui/state-page.ts';
import {
  allianceCard, allianceMembersPage, allianceOverviewPage, groupOfSlot, utcFromShownHour, type CardTimesEditing
} from './ui/alliance-page.ts';
import { choiceRow } from './ui/data-table.ts';
import { loadDateChanges, loadSchedules, loadSettings } from './data/schedules.ts';
import {
  categoryOf, dayNameOf, eventStepsByEventType, eventTypeById, eventTypeColor, eventTypeName, eventTypeShortName, eventTypeStageName, wholeEventTypeOf,
  isDetailsOnly, festivalPartKind, partOfByEventTypeId, partDaysOfEvent, sameRowAsByEventTypeId, alsoStandaloneEventTypeIds, phaseName, phaseNameForDay, phaseShortName, phasesByEventType,
  phaseNote, pointSourcesForDay, seasonOf, showsTimesInLine, sortOrderOf, stepDetail, stepLabel, stepNote,
  rewardsOf
} from './data/catalog.ts';
import type { TabBand } from './data/catalog.ts';
import {
  minutesFromTime, startOfMonth, startOfWeek, textFromDay, todayNumber, yearAndMonthOf, dayFromText, MINUTES_PER_DAY
} from './calendar/days.ts';
import { buildOccurrences, groupChanges, type ExpandOptions, type Occurrence, type Schedule } from './calendar/occurrences.ts';
import { buildBarsForRange, type Bar } from './calendar/bars.ts';
import { daySegments } from './calendar/day-segments.ts';
import { contentsOfDay, timelineOrder, windowOfDay, type Moment } from './calendar/day-timeline.ts';
import { fortBattleIsShown, fortBattlesOnDay, fortPhaseOfDay } from './calendar/fort-battles.ts';
import { fortBattlesSection } from './ui/fort-battles.ts';
import { SHOWDOWN_RESULT_FORM_ID, updateShowdownForm } from './ui/showdown-result.ts';
import { fortFullName } from './calendar/fort-season.ts';
import { buildEventTree, familyOccurrences, type EventTree } from './calendar/event-tree.ts';
import { clockText, currentTimeMode, gameClockText, nowMinute, setTimeMode, shownDayOf, type TimeMode } from './calendar/time-mode.ts';
import { dayRangeText, spanDaysText, spanText } from './calendar/spans.ts';
import { longDayText, shortDayText } from './ui/day-names.ts';
import { availabilityAsk, startTimes, watchAvailabilitySlider, type AskAccount, type AskState } from './ui/availability-ask.ts';
import { attendancePage, type AttendanceSort } from './ui/attendance-page.ts';
import { placeTyrantRearmament, tyrantSchedulePage } from './ui/tyrant-schedule.ts';
import { nextDraftName } from './ui/draft-names.ts';
import { COMBATANT_PLACES, FILLER_PLACES, pickButtons, PICK_HEADS, qualifyingFacts, tyrantRosterPage, type RosterPerson } from './ui/tyrant-roster.ts';
import { SVS_WINDOW, TYRANT_WINDOW, answerOf, castleClock, readAttendance, readUnanswered, saveBattleAnswer, type AttendanceLine, type BattleWindowLook } from './data/battle-availability.ts';
import { preferencesFrom, readPreferences, savePreferencesWithLogin, writePreferences, type Preferences } from './data/preferences.ts';
import {
  answersForPlayerOf, answersForPlayers, comparesStates, isAdmin, isMapKeeper, isOwner, leadsAlliance, managesBattles, managesPreparation, managesState, plansForts, switchesEvents, signOut,
  isStateMemberNow, seesAsGuest, signedInPerson, type SignedInPerson
} from './data/auth.ts';
import {
  cleanTime, removeAllianceTime, saveAllianceTime, saveDateChange, saveFortAssignment, savedAllianceTime, saveScheduleRepeat,
  setAllianceTime
} from './data/editing.ts';
import {
  allianceTimesAsk, allianceTimesHead, allianceTimesRows, allianceTimesTimeline, eyeIcon, freeSlots, type AllianceTimeEntry,
  type AllianceTimesRowsOptions, type TimesTimelineRow
} from './ui/alliance-times-rows.ts';
import { EDIT_ICON, allianceTimeForm, dateChangeForm, editButton, fortForm, pencilButton, scheduleForm } from './ui/edit-forms.ts';
import { RESULT_ALREADY_SAVED, deleteRow, loadRows, saveRow, setRosterLevelSix, type Row } from './data/records.ts';
import { keepRead, keepReadsFor, keptRead } from './data/kept-reads.ts';
import { IdTaken, removeGameAccount, saveGameAccount, setGameAccountKinds } from './data/player-profile.ts';
import {
  accountColour, stillUpdating, accountMenu, accountQuestion, playerProfile, deviceZone, type PersonDetails, filterFoundryPower, fitPlayerPage, foundryText, filterId, gameReadOf, idProblem, rosterEntriesOf, stateBoardsOf, TROOP_KINDS,
  type AllianceMove, type BarAccount, type BoardEntry, type GameRead, type LookUpState, type RosterEntry, type SkillLevels, type TroopKind
} from './ui/player-profile.ts';
import { readPrepDates, readPrepView, type PrepView } from './data/svs-prep-points.ts';
import { SvsPrepPage, fitPrepNames } from './ui/svs-prep-page.ts';
import { PrepStandings } from './ui/svs-prep-standings.ts';
import { askComparison, askGameRefresh, lookUpGameAccount, readComparison, readGamePictures, readGamePlayers, readGameRosters, readMapCities, saveCastleSkin, readPlayerAlliances, readStateBoards, readStateRanks, readSkillLevels, readKeptBirthday, setPlayerAlliance, setSkillLevel, settleAllianceMove } from './data/game-data.ts';
import {
  LABYRINTH_STAGES, boardDragActive, boardsFrom, endBoardDrag, leaderboardsControls, leaderboardsPage, moveBoardDrag, orderedBoardKeys,
  compareBoxesMarkup, startBoardDrag, versusMarkup, type Board
} from './ui/state-leaderboards.ts';
import {
  ALLIANCE_RESULT_EVENTS, LEGION_EVENTS, addResultsHead, allianceResultsPage, championshipStars, opponentNotesPage, resultsTab, resultsTabActions,
  svsHistorySection, svsRunOn, sunfireHistorySection, tyrantHistorySection, allianceResultsControls, EVENTS_WITH_RESULT_SETTINGS, submittedResultCard, submittedVerdict
} from './ui/results.ts';
import { seasonPrepOrder, seasonPrepRankingMarkup } from './ui/svs-prep-ranking.ts';
import { FOUNDRY_RESULT_FORM_ID, drawFoundryResults, foundryMemberRow, layOutResultPanels, usePlayerPictures } from './ui/foundry-result.ts';
import { letWheelScrollSidewaysRows } from './ui/wheel-sideways.ts';
import { SVS_EDIT_FORM_ID, preparationOutcome, totalsOutcome, updateSvsEditor } from './ui/svs-results.ts';
import { handleTimeFieldBlur, handleTimeFieldFocus, handleTimeFieldInput, handleTimeFieldKeys, handleTimeFieldPaste } from './ui/time-field.ts';
import { moveRankingRow, rankingFromForm, toggleChampionshipLane } from './ui/championship-results.ts';
import { planFirstRow, planNoteEdit } from './ui/plan-note.ts';
import { svsOpponentEdit, svsOpponentFirstRow } from './ui/svs-opponent.ts';
import { SUBMITTED_EVENTS, fieldsOfForm, formOfFields, hasSubmissionsDot, submissionsPage, type SubmissionStatus } from './ui/submissions.ts';
import { markOwnSubmissionsSeen } from './data/submissions.ts';
import { answerUnlockRequest, readUnlockRequests, unlockThingAt, type UnlockRequest } from './data/map-elements.ts';
import { personalEntryForm, personalEntryOf } from './ui/personal-entry.ts';
import {
  academiesPage, availabilityPage, facilitiesPage, planPage,
  rosterPage, adminPage, territoryPage, type WorkContext,
  ROLE_NAMES
} from './ui/working-pages.ts';
import { skillsPage } from './ui/skills-page.ts';
import { yearRunSteps, yearViewRuns, type YearRun } from './calendar/year-runs.ts';
import { evenColour } from './ui/even-colour.ts';
import { GameReads, emptyGameRead, seesPlanningWith, withRoster } from './data/game-reads.ts';
import { ACCOUNT_PAGES, ARROW_LEFT, ARROW_RIGHT, FUNNEL_ICON, PAGES, YEAR_VIEW_SHOWN, calendarToolbar, guestMayOpen, limitedMayOpen, pageById, isPreview, sectionNav, setAttendanceIsAsked, setViewerLeads, setHiddenSubPages, isHiddenSubPage, shownSubPages, timeSwapButton, topBar, type CalendarView } from './ui/shell.ts';
import { previewSample } from './data/preview-sample.ts';
import { pagePlan } from './ui/page-plan.ts';
import { startKeyboardLift } from './ui/keyboard-lift.ts';
import { freshenBattles, battleCarries, battleChange, battleClick, battleFocus, battleInput, battlePicked, battlePointerDown, setBattleRedraw, svsBattleMapMarkup, warmBattle, svsPlanMarkup, svsPlanBarMarkup, tyrantMapMarkup, tyrantPlanMarkup, type BattleContext } from './ui/battle-planning.ts';
import { playerPage } from './ui/player-page.ts';
import type { AddOptions, ProfileOptions, ProfilePlayer } from './ui/player-profile.ts';
import { CATEGORY_ORDER, DEFAULT_CATEGORIES, filtersSheet } from './ui/category-chips.ts';
import { monthGridRange, monthTitle, monthView } from './ui/month-view.ts';
import { weekTitle, weekView } from './ui/week-view.ts';
import { yearView } from './ui/year-view.ts';
import { yearOverview } from './ui/year-overview.ts';
import { dayPanel } from './ui/day-panel.ts';
import { eventPanel, groupPanel, layOutTimelineDots, type RewardViewState, setOpenPointRows, timesPanel } from './ui/event-panel.ts';
import { partOpenings } from './ui/bar.ts';
import { fitNextTiles, nextUpTiles } from './ui/next-up.ts';
import { watchForNewVersion } from './ui/new-version.ts';
import { problemPanel } from './ui/problem-panel.ts';
import { imageUrl, installIconFallback } from './ui/event-icon.ts';
import { startSignIn } from './ui/sign-in.ts';
import { setSignInWays, startConnectLogin } from './ui/connect-login.ts';
import { linkRequest, startLoginHelp } from './ui/login-help.ts';
import { fitBarLabels, layoutBars, shortenDayNames, sizeLanes } from './ui/layout-bars.ts';
import { startAppWorker } from './app-worker.ts';
import { startTabIcon } from './tab-icon.ts';
import { watchInstall, installOffered, installApp } from './app-install.ts';

// The browser's own scroll memory is off from the very start, before it can put a
// reloaded page back where it was (the site places every scroll itself).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';


// On the Hive map grey means a facility no alliance holds (her, 18 Dec 05:00), so an alliance without its own colour,
// or with a grey one, takes a colour no other alliance has, in the site's alliance order.
const FREE_MAP_COLOURS = ['#4FB86A', '#E8C547', '#2BB5A8', '#9BCB3C', '#B07A4A', '#E07BC4', '#6E8B3D', '#C9A227', '#5FA8A0', '#A86CC1'];
function isGrey(hex: string): boolean {
  const parts = hex.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!parts) return false;
  const [red, green, blue] = parts.slice(1).map(part => parseInt(part, 16));
  return Math.max(red, green, blue) - Math.min(red, green, blue) < 24;
}
function mapColourOf(alliance: Alliance): string {
  const own = alliance.accentColor || alliance.baseColor;
  if (own && !isGrey(own)) return own;
  const taken = new Set(alliances.flatMap(one => [one.baseColor, one.accentColor]).filter((one): one is string => !!one).map(one => one.toUpperCase()));
  const free = FREE_MAP_COLOURS.filter(one => !taken.has(one.toUpperCase()));
  const without = inAllianceOrder(alliances).filter(one => { const colour = one.accentColor || one.baseColor; return !colour || isGrey(colour); });
  return free[without.findIndex(one => one.id === alliance.id) % Math.max(free.length, 1)] ?? '#8C96A8';
}

const STATE_NUMBER = '1458';
// The season the first written-down battle day belongs to, so later seasons can be
// counted forward from it.
const FIRST_FORT_SEASON = 16;

// What the page is looking at. Changing these and calling draw() is the whole of it.
const view = {
  openPage: 'calendar',
  // The page inside the open section. Empty means the section's first one.
  openSubPage: '',
  calendarView: 'month' as CalendarView,
  // The day the calendar is built around: the month or week it falls in.
  focusDay: todayNumber(),
  chosenDay: todayNumber(),
  // On a phone the day's details slide up over the calendar.
  isPanelOpen: false,
  shownCategories: new Set<string>(DEFAULT_CATEGORIES),
  // Which alliance the player is in. Nothing is picked until they sign in, and until
  // then no alliance times show, the same as in the old app.
  myAllianceId: null as string | null,
  hiddenEvents: new Set<string>(),
  // Whether "Show on the calendar" is open (on the leaderboards, the boards' priority list).
  filtersOpen: false,
  // My alliance › Results: the event whose history is open, or empty for the latest results.
  resultHistory: '',
  // The submission opened on Submissions, or ''.
  openSubmission: '',
  // The leaderboards' filters, one for State > Leaderboards and one for SvS > Side by side (Roxanne, 29 Nov: "it should
  // be a filter for the svs and a separate one for state leaderboards"): the boards' order, those hidden (on the phone
  // and the computer alike), and how many ranks.
  boardFilters: {
    state: { order: [] as string[], hidden: new Set<string>(), count: 20 },
    svs: { order: [] as string[], hidden: new Set<string>(), count: 20 },
    // Admin > Compare's own (Roxanne, 29 Nov: "It comes with a separate set of filters too").
    compare: { order: [] as string[], hidden: new Set<string>(), count: 20 }
  },
  pickedYearRun: null as string | null,
  // The first of the transfer dates on screen, and what is filtered out.
  predictionFirstDate: '',
  // Which battles' transfers are listed. At least one of the two stays on. The
  // Timeline opens on SvS only, All and Groups (Roxanne, 24 Nov).
  predictionShowsSvs: true,
  predictionShowsSunfire: false,
  // 'all' or 'mine': the whole list, or our own group.
  predictionScope: 'all',
  // What is typed in the state box, kept as written.
  // True to show each group as one row rather than its subgroups.
  predictionMergesGroups: true,
  // The run whose own page is open.
  openEventKey: null as string | null,
  // The tab last opened (Timeline is the first). An event without that tab opens on
  // its first one.
  openInfoTab: '',
  // Each section's page looked at last; the section opens on it when it still shows it.
  openSubPages: new Map<string, string>(),
  // The day the open event was tapped on, used to find it among the runs nearby.
  openEventDay: todayNumber(),
  // The day it was opened from, when it was opened from a day's timeline.
  openedFromDay: null as number | null,
  // What was tapped to open it and the minute that starts, which picks the row to mark
  // when the event is not running.
  tappedKey: null as string | null,
  tappedMinute: NaN,
  // Set when an event has just been opened, so the panel scrolls to its marked row.
  scrollsToMarkedRow: false,
  pickedRowKey: null as string | null,
  // Which alliance times the player follows, by schedule.
  followedScheduleIds: new Set<string>(),
  // Their own alliance's times they took out of their timeline with the eye.
  hiddenScheduleIds: new Set<string>(),
  // The alliance-times rows of the open event: choosing what to follow, or editing (R4s, admins),
  // with what is being edited until Save.
  timesMode: null as null | { runKey: string; mode: 'choose' | 'edit' },
  timesDraft: { times: new Map<string, string>(), removed: new Set<string>(), adding: [] as { allianceId: string; group: number; time: string }[], asking: null as string | null },
  // The rows of the open event whose points are open.
  openPointRows: new Set<string>(),
  // The form a pencil opened: "schedule|<id>", "alliance|<id>", "date|<id>|<date>" or
  // "fort|<season>|<phase>|<fort>". Null when none is open.
  editing: null as string | null,
  // The battle day of the fortress phase on the board, when stepped away from the one
  // being played. Null shows the phase being played.
  fortressBattleDay: null as number | null,
  // The event the Event section shows instead of the current one, for those who switch events; null is the current one.
  viewedEventTypeId: null as string | null,
  // State managers planning the forts in place: whether the pencil is on, which of the
  // two ways is drawn, the choice picked in the palette, and the card whose choices are
  // open.
  fortressEditing: false,
  fortressPickStyle: 'paint' as 'paint' | 'chips',
  fortressBrush: '',
  fortressOpenPlace: '',
  // Add alliance's box open in the fort's choices.
  fortAddingAlliance: false,
  // The rank whose academy and extra are being picked under the season's SvS ranking (her, 17 Dec 00:30).
  fortressRankOpen: null as number | null,
  // The drafts' pick in the planning row is open.
  fortDraftsOpen: false,
  rewardView: {
    openList: new Map<string, string>(),
    openBand: new Map<string, string>(),
    ownBand: new Map<string, string>()
  } as RewardViewState
};

let expandOptions: ExpandOptions | null = null;
let transferFollows: 'svs' | 'sunfire' = 'svs';
let schedules: Schedule[] = [];
// The first fortress battle day ever written down, which every season is counted from.
let firstFortBattleDay = NaN;
let fortAssignments: FortAssignment[] = [];
// Why the last fort choice could not be saved, shown under the board until the next one.
let fortSaveProblem = '';
let rallyLeads: RallyLead[] = [];
let buffAllocations: BuffAllocation[] = [];
// Every date the predictions hold, and the groups of the one on screen.
let transferDates: string[] = [];
let transfers: Transfer[] = [];
let invites: Invite[] = [];
// 1458's group on each transfer date ("1428–1491"), read when a transfer is shown.
const ourGroupByDate = new Map<string, string | null>();
const groupDatesBeingRead = new Set<string>();
// The published ranges on the next window's date, for the group this state is in.
let transferGroups: TransferGroup[] = [];
// The days the SvS battle and Sunfire Castle fall on, so each transfer can say which
// of them it follows.
let svsBattleDays = new Set<number>();
let sunfireDays = new Set<number>();
let alliances: Alliance[] = [];
// Who is signed in on this browser, or null for a guest.
let person: SignedInPerson | null = null;
// Which parts of the player's page are open for editing ('troops' for the skill levels,
// 'listed' for an account being added). They stay open while the page is redrawn after
// a pick.
const playerEditing = new Set<string>();
// The account's columns changed on the player's page but not saved yet.
const playerDraft: Row = {};
// The game account open on the player's page: its id, 'new' for an alt being added, or
// null for the main.
let openGameAccount: number | 'new' | null = null;
// A farm opened from the photo bar (shown on its own, read only), or 'new' while an
// account is being added from the menu, and that account's details not saved yet.
let openListed: number | 'new' | null = null;
const listedDraft: Row = {};
// What each account is while "Edit accounts" is open, by the account's id ("kind:12").
const kindsDraft: Row = {};
// An event's answer waiting for "Save for which accounts?" (only with alts).
let pendingAccountSave: { formName: string; key: string; values: FormData } | null = null;
// The state's top-100 boards, by in-game ID, read once with the accounts' game data.
let stateBoards = new Map<string, Record<string, BoardEntry>>();
// What the game says about the person's accounts, by in-game id, and the skill levels of
// their Exalted troops; read once the accounts are known, and again after a refresh.
const gameReads = new GameReads();
// The alliances' rosters by in-game ID, read with the players' own data.
let rosterEntries = new Map<string, RosterEntry>();
let rostersRead = false;
const skillLevels = new Map<string, Row>();
// Each account's alliance as the site keeps it, by in-game ID (it follows a move only
// after 24 hours there, or once the move is confirmed).
const playerAlliances = new Map<string, Row>();
let gameReadFor = '';
// While an account is being added: what its typed id turned out to be in the game.
let lookUp: LookUpState = { kind: 'none' };
// The alliance of the account the player is on becomes "my alliance" once the game
// accounts are read after signing in.
let activeAllianceApplied = false;
// What the player was doing when asked to save before leaving: run once they answer.
let pendingLeave: { parts: string[]; then: () => void } | null = null;

// How the calendar turns schedules into runs; built in one place for the first load and after a save.
// A guest's calendar has only the events' own schedules: guests see the alliances' times on State's Alliances page
// only (Roxanne, 10 Dec: "that's for the calendar, but I need you to let us see the alliance page from the state").
function calendarOptions(loadedSchedules: Schedule[], changes: Parameters<typeof groupChanges>[0]): ExpandOptions {
  const shownSchedules = seesAsGuest(person) ? loadedSchedules.filter(one => !one.allianceIds) : loadedSchedules;
  return { allSchedules: shownSchedules, changesBySchedule: groupChanges(changes), partOfByEventTypeId, partDaysOfEvent };
}

function runsBetween(fromDay: number, toDay: number) {
  if (!expandOptions) return [];
  return buildOccurrences(fromDay, toDay, transferFollows, expandOptions);
}

function barOptions() {
  return {
    phasesByEventType, minutesFromTime, isDetailsOnly, categoryOf, partOfByEventTypeId, alsoStandalone: alsoStandaloneEventTypeIds,
    shownCategories: view.shownCategories, hiddenEvents: view.hiddenEvents,
    myAllianceIds: allianceFamilyOf(view.myAllianceId)
  };
}

function weekRowOptions() {
  return {
    pieceOptions: {
      daySegmentsOf: (bar: Bar) => daySegments(bar, dayNameOf),
      partOfByEventTypeId, sameRowAsByEventTypeId, categoryOf, categoryOrder: CATEGORY_ORDER, sortOrderOf,
      phaseNameOf: phaseName, phaseShortNameOf: phaseShortName
    },
    barOptions: { partOfByEventTypeId, lit: null, litKeys: litEventKeys() },
    // While an event is open, it is lit and no day is picked.
    chosenDay: view.openEventKey ? NaN : view.chosenDay
  };
}

// The runs of the event open in the panel: the run itself, its parts, and the whole it
// is a part of. A gathered bar of alliance times is lit by its own key.
function litEventKeys(): Set<string> {
  const key = view.openEventKey;
  if (!key || view.calendarView === 'year') return new Set();
  if (key.startsWith('group|')) return new Set([key]);
  const nearby = runsBetween(view.openEventDay - 40, view.openEventDay + 40);
  const occurrence = nearby.find(one => one.key === key) ??
    nearby.find(one => key.startsWith(one.key + '|'));
  if (!occurrence) return new Set();
  return new Set(familyOccurrences(occurrence, nearby, partOfByEventTypeId).map(one => one.key));
}

// The stretch of days the view on screen needs, and the title above it.
function viewRange(): { from: number; to: number; title: string } {
  const { year, month } = yearAndMonthOf(view.focusDay);
  if (view.calendarView === 'month') {
    const range = monthGridRange(year, month);
    return { ...range, title: monthTitle(year, month) };
  }
  if (view.calendarView === 'week') {
    const weekStart = startOfWeek(view.focusDay);
    return { from: weekStart, to: weekStart + 6, title: weekTitle(weekStart) };
  }
  const yearStart = startOfMonth(year, 0);
  const yearEnd = startOfMonth(year + 1, 0) - 1;
  return { from: yearStart, to: yearEnd, title: String(year) };
}

function yearRunsForView(): YearRun[] {
  const today = todayNumber();
  return yearViewRuns(runsBetween(today - 400, today + 400), { partOfByEventTypeId, sortOrderOf });
}

function calendarBody(range: { from: number; to: number }): string {
  if (view.calendarView === 'year') {
    return yearView(yearAndMonthOf(view.focusDay).year, yearRunsForView(), view.pickedYearRun);
  }
  // A week either side, so a bar reaching into the view is whole.
  const runs = runsBetween(range.from - 8, range.to + 8);
  if (view.calendarView === 'week') {
    // The week follows the month (Roxanne, 28 Nov night: "It's exactly like the month, but for a week"): its bars are
    // built over the weeks around it, as the month builds them, so a bar going on past the week is drawn the same way.
    const weekBars = buildBarsForRange(runsBetween(range.from - 15, range.to + 15), range.from - 7, range.to + 7, barOptions());
    return weekView(startOfWeek(view.focusDay), weekBars, weekRowOptions());
  }
  const bars = buildBarsForRange(runs, range.from, range.to, barOptions());
  const { year, month } = yearAndMonthOf(view.focusDay);
  return monthView(year, month, bars, weekRowOptions());
}

// The column beside the calendar: the next two events, then one panel box. The box
// holds the year's overview, an open event, a gathered bar's times, or the chosen
// day. It is always the same box, so it scrolls on its own on a computer and slides
// up over the calendar on a phone, whatever is in it.
function sideColumn(): string {
  const today = todayNumber();
  const nextUp = `<div class="next-up">${nextUpTiles(runsBetween(today - 14, today + 60))}</div>`;
  const contents = panelContents();
  // An open event keeps its way back and its head in place; only its body scrolls.
  const holdsEvent = contents.includes('class="event-page-body"');
  return nextUp +
    `<aside class="day-panel${view.isPanelOpen ? ' open' : ''}${holdsEvent ? ' holds-event' : ''}"` +
    ` aria-label="Day details">` + contents + '</aside>';
}

const BACK_ARROW_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
  ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';

function panelContents(): string {
  if (view.calendarView === 'year') {
    const runs = yearRunsForView();
    return `<button type="button" class="day-back" data-close-day>${BACK_ARROW_SVG}Back</button>` +
      yearOverview(runs, {
        pickedRun: view.pickedYearRun,
        stepsOf: run => yearRunSteps(run, phasesByEventType, minutesFromTime, phaseName, eventTypeName)
      });
  }

  const day = view.chosenDay;
  const myAllianceIds = allianceFamilyOf(view.myAllianceId);

  if (view.openEventKey) {
    const opened = openEventMarkup(view.openEventKey, view.openEventDay, myAllianceIds);
    if (opened) return opened;
    view.openEventKey = null;
  }
  const contents = contentsOfDay(
    runsBetween(day - 8, day + 8).filter(one => {
      const category = one.allianceIds.length ? 'alliance' : categoryOf(one.eventTypeId);
      return view.shownCategories.has(category) &&
        !view.hiddenEvents.has(category + '|' + (partOfByEventTypeId.get(one.eventTypeId) ?? one.eventTypeId));
    }),
    day,
    {
      stepsByEventType: eventStepsByEventType, nameOf: eventTypeName, stepLabel,
      phaseNameForDay, dayNameOf, myAllianceIds, timesInLine: showsTimesInLine, seasonOf,
      allianceTagsOf: one => one.allianceIds.length
        ? ' · ' + one.allianceIds.filter(id => myAllianceIds.includes(id)).map(allianceTag).join(', ')
        : '',
      lengthOf: one => one.endMinute - one.startMinute
    });

  contents.moments = timelineOrder(contents.moments.concat(fortMomentsOfDay(day, myAllianceIds), pickedTimesOfDay(day)));

  return dayPanel(day, contents, {
    stateNumber: STATE_NUMBER,
    restricted: !person ? 'sign-in' : seesAsGuest(person) ? 'link-account' : null,
    needsAlliancePick: !seesAsGuest(person) && view.shownCategories.has('alliance') && !myAllianceIds.length,
    allianceChoices: inAllianceOrder(alliancesStillHere(alliances))
      .map(one => ({ id: one.id, tag: one.tag }))
  });
}

// The fortress battles on a day, as rows of its timeline: "Fortress No. 3 battle · TOP".
// Each opens the Fortress Battles event it belongs to.
function fortMomentsOfDay(day: number, myAllianceIds: string[]): Moment[] {
  const window = windowOfDay(day);
  const count = { firstBattleDay: firstFortBattleDay, firstSeason: FIRST_FORT_SEASON };
  const fortRuns = runsBetween(day - 8, day + 8).filter(one => one.eventTypeId === 'fortress-battles');
  const moments: Moment[] = [];
  // With "Mine" a shown day can reach into the game days either side of it.
  for (let gameDay = day - 1; gameDay <= day + 1; gameDay++) {
    for (const battle of fortBattlesOnDay(gameDay, count, fortAssignments)) {
      if (battle.minute === null || battle.minute < window.start || battle.minute >= window.end) continue;
      if (!fortBattleIsShown(battle, view.shownCategories, myAllianceIds)) continue;
      const run = fortRuns.find(one => one.startMinute <= battle.minute! && one.endMinute > battle.minute!);
      const holder = battle.allianceId ? ' · ' + allianceTag(battle.allianceId) : '';
      moments.push({
        minute: battle.minute, eventTypeId: 'fortress-battles', occurrenceKey: run?.key ?? '',
        title: fortFullName(battle.fort) + ' battle' + holder,
        isEnd: false, isReset: false, priority: 0
      });
    }
  }
  return moments;
}

// The times the player picked for their personal events (Frostfire's slot), as
// moments in the day's timeline.
function pickedTimesOfDay(day: number): Moment[] {
  if (!person) return [];
  const entries = rowsOf('personal_entries');
  if (!entries) return [];
  const window = windowOfDay(day);
  const moments: Moment[] = [];
  for (const run of runsBetween(day - 1, day + 1)) {
    if (categoryOf(run.eventTypeId) !== 'personal' || !view.shownCategories.has('personal')) continue;
    const entry = personalEntryOf(entries, run);
    if (!entry?.my_time) continue;
    for (let runDay = run.startDay; runDay <= run.endDay; runDay++) {
      const minute = runDay * MINUTES_PER_DAY + minutesFromTime(String(entry.my_time).slice(0, 5));
      if (minute < window.start || minute >= window.end || minute < run.startMinute || minute >= run.endMinute) continue;
      moments.push({
        minute, eventTypeId: run.eventTypeId, occurrenceKey: run.key,
        title: eventTypeName(run.eventTypeId) + ' · your slot', isEnd: false, isReset: false, priority: 0
      });
    }
  }
  return moments;
}

// What a gathered bar's key looks like: "group|<event type>|<day>".
function groupPanelMarkup(key: string, myAllianceIds: string[]): string | null {
  const parts = key.split('|');
  const eventTypeId = parts[1];
  const day = Number(parts[2]);
  if (!eventTypeById(eventTypeId) || Number.isNaN(day)) return null;
  if (eventTypeById(eventTypeId)?.timesPanel) return timesPanelMarkup(eventTypeId, day, myAllianceIds);

  // An event whose times are set in its own panel (Foundry) opens the run that day belongs to.
  if (eventTypeById(eventTypeId)?.allianceTimesOpenPanel) {
    const run = runsBetween(day - 40, day + 1).find(one => one.eventTypeId === eventTypeId &&
      one.allianceIds.length === 0 && one.startDay <= day && one.endDay >= day);
    if (run) return openEventMarkup(run.key, day, myAllianceIds);
  }

  const window = { start: day * 1440, end: (day + 1) * 1440 };
  const times = runsBetween(day - 1, day + 1)
    .filter(one => one.eventTypeId === eventTypeId && one.allianceIds.length > 0 &&
      one.allianceIds.some(id => myAllianceIds.includes(id)) &&
      one.startMinute < window.end && one.endMinute > window.start)
    .sort((left, right) => nameOfAllianceTime(left).localeCompare(nameOfAllianceTime(right)) ||
      left.startMinute - right.startMinute);

  return groupPanel({
    eventTypeId, day, times, backToDay: view.openedFromDay,
    nameOfTime: nameOfAllianceTime,
    followedScheduleIds: view.followedScheduleIds,
    pencilFor: one => mayChangeAllianceTime(one)
      ? pencilButton('alliance|' + one.scheduleId, 'Change this time') : '',
    formFor: one => allianceTimeFormFor(one)
  });
}

// An alliance's R4 or R5, or an admin, may change that alliance's own time.
function mayChangeAllianceTime(occurrence: Occurrence): boolean {
  return occurrence.allianceIds.some(id => leadsAlliance(person, id));
}

function allianceTimeFormFor(occurrence: Occurrence): string {
  if (view.editing !== 'alliance|' + occurrence.scheduleId) return '';
  const schedule = schedules.find(one => one.id === occurrence.scheduleId);
  return schedule ? allianceTimeForm(schedule, nameOfAllianceTime(occurrence)) : '';
}

// One edit button in an event's head, for anyone who may change something about it. It
// opens every form they may use: this date (admins), the event's dates and repeat
// (the owner), or their alliance's own time (its R4 or R5).
// No Edit in an event's head, on any event (Roxanne, 27 Nov: "I said edit will not be
// there"). The date, repeat and alliance-time forms move to the admin menu, still to design.
function headPencilsOf(occurrence: Occurrence): string {
  return '';
  if (eventTypeById(occurrence.eventTypeId)?.datesLocked) return '';
  const ownTime = occurrence.allianceIds.length > 0;
  const mayEdit = isAdmin(person) || (ownTime && mayChangeAllianceTime(occurrence));
  return mayEdit ? editButton('head|' + occurrence.key) : '';
}

// The alliance's tier for an event with tiers, under the event's name (mockup: the tier
// comes from the alliance's record, else the only tier we have rewards for). R4s get a tiny
// edit after it.
function tierLineOf(occurrence: Occurrence): string {
  const fields: Record<string, string> = {
    'alliance-championship': 'championship_tier', 'winter-siege': 'winter_siege_tier'
  };
  const field = fields[occurrence.eventTypeId];
  if (!field) return '';
  const record = view.myAllianceId
    ? (rowsOf('alliance_records') ?? []).find(one => one.alliance_id === view.myAllianceId) : undefined;
  const bands = rewardsOf(occurrence.eventTypeId, occurrence.eventTypeId === 'winter-siege' ? 'tier' : 'group')
    .map(row => row.band).filter(Boolean);
  const tier = String(record?.[field] ?? (new Set(bands).size === 1 ? bands[0] : ''));
  const mayEdit = Boolean(view.myAllianceId) && leadsAlliance(person, view.myAllianceId as string);
  if (!tier && !mayEdit) return '';
  // With no tier yet, R4s read "Set tier" as written, not in capitals (Roxanne, 27 Nov).
  return `<span class="tier-head${tier ? '' : ' unset'}">${escapeForPage(tier || 'Set tier')}` +
    (mayEdit ? `<button type="button" class="edit-button tier-edit" data-edit="tier|${escapeForPage(occurrence.key)}"` +
      ` aria-label="Change the tier">${EDIT_ICON}</button>` : '') + '</span>';
}

// The forms the head's edit button opened, for this event.
function headFormOf(occurrence: Occurrence): string {
  if (view.editing !== 'head|' + occurrence.key) return '';
  const schedule = schedules.find(one => one.id === occurrence.scheduleId);
  if (!schedule) return '';
  let html = '';
  if (isAdmin(person)) {
    const originalDate = textFromDay(occurrence.originalDay);
    const change = expandOptions?.changesBySchedule.get(schedule.id)?.get(originalDate);
    html += dateChangeForm(schedule.id, originalDate, change, schedule.datesAreEstimated);
  }
  if (occurrence.allianceIds.length > 0) {
    if (mayChangeAllianceTime(occurrence)) html += allianceTimeForm(schedule, nameOfAllianceTime(occurrence));
  } else if (isOwner(person)) {
    html += scheduleForm(schedule);
  }
  return html;
}

// "DVL BT1": the alliance tags of a time, and which of the event's slots it is.
function nameOfAllianceTime(occurrence: Occurrence): string {
  const tags = occurrence.allianceIds.map(allianceTag).join(', ');
  const group = occurrence.groupNumber ? ' ' + occurrence.groupNumber : '';
  return tags + group;
}

// The alliance-times feature (alliance-times-rows.ts) for the open run: every alliance's times on the
// day of the event's named row (Foundry's and Canyon's Battle), what the player follows, and who may edit.
interface OpenTimes {
  runKey: string;
  eventTypeId: string;
  day: number;
  repeatEveryDays: number | null;
  label: string;
  options: AllianceTimesRowsOptions;
  // The day each group falls on, where groups are days (Crazy Joe's Tuesday and Thursday).
  dayOfGroup?: (group: number) => number;
}
let openTimes: OpenTimes | null = null;

function timesOf(occurrence: Occurrence, tree: EventTree, nearby: Occurrence[], myAllianceIds: string[]): OpenTimes | null {
  const type = eventTypeById(occurrence.eventTypeId);
  if (!type?.timesOnRow || occurrence.allianceIds.length > 0) return null;
  const row = tree.rows.find(one => one.level === 0 && !one.isEndRow && !one.isSideRow &&
    one.label.toLowerCase() === (type.timesOnRow as string).toLowerCase());
  if (!row) return null;
  const day = Math.floor(row.minute / MINUTES_PER_DAY);
  const tagOf = (id: string) => allianceTag(id);
  const entries: AllianceTimeEntry[] = nearby
    .filter(one => one.eventTypeId === occurrence.eventTypeId && one.allianceIds.length > 0 && one.startDay === day)
    .sort((left, right) => left.startMinute - right.startMinute ||
      tagOf(left.allianceIds[0]).localeCompare(tagOf(right.allianceIds[0])) || (left.groupNumber ?? 0) - (right.groupNumber ?? 0))
    .map(one => {
      const isOurs = one.allianceIds.some(id => myAllianceIds.includes(id));
      const schedule = schedules.find(each => each.id === one.scheduleId);
      return {
        scheduleId: one.scheduleId, allianceId: one.allianceIds[0], tag: tagOf(one.allianceIds[0]),
        group: one.groupNumber ?? 1, timeText: clockText(one.startMinute),
        timeUtc: (schedule?.startTimeUtc ?? '').slice(0, 5), isOurs,
        isShown: isOurs ? !view.hiddenScheduleIds.has(one.scheduleId) : view.followedScheduleIds.has(one.scheduleId)
      };
    });
  const runKey = occurrence.eventTypeId + '|' + day;
  const mode = view.timesMode?.runKey === runKey ? view.timesMode.mode : 'view';
  const editableAlliances = timesEditableAlliances();
  const schedule = schedules.find(one => one.id === occurrence.scheduleId);
  openTimes = {
    runKey, eventTypeId: occurrence.eventTypeId, day, repeatEveryDays: schedule?.repeatEveryDays ?? null,
    label: type.timesOnRow,
    options: {
      groupWord: type.groupWord ?? 'Time', groupCount: Number(type.groupCount ?? 1) || 1, entries, mode,
      mayEdit: editableAlliances.length > 0, editableAlliances, draft: view.timesDraft
    }
  };
  return openTimes;
}

// Admins may set every alliance's times; an R4 or R5 their own alliance's and its academies'.
function timesOrderedAlliances(): Alliance[] {
  return inAllianceOrder(alliancesStillHere(alliances));
}

// The state's alliances in their order, each main alliance followed by its academies.
function timesAllianceOrder(): string[] {
  return timesOrderedAlliances().map(one => one.id);
}

function timesEditableAlliances(): { id: string; tag: string }[] {
  return timesOrderedAlliances()
    .filter(one => isAdmin(person) || leadsAlliance(person, one.id) || (one.mainAllianceId !== null && leadsAlliance(person, one.mainAllianceId)))
    .map(one => ({ id: one.id, tag: one.tag }));
}

// Bear Hunt, Crazy Joe and Mercenaries: the alliances' times on a short timeline of their own (Roxanne, 28 Nov,
// mockup tools/render/mockups/alliance-times-timeline.py). Bear: the day's row with every alliance's traps;
// Crazy Joe: a row for Tuesday and one for Thursday, each day a time of its own; Mercenaries: the event's line
// from its start to its end, the Captains' times under their day.
function timesPanelMarkup(eventTypeId: string, day: number, myAllianceIds: string[]): string | null {
  const type = eventTypeById(eventTypeId);
  if (!type?.timesPanel) return null;
  const nearby = runsBetween(day - 40, day + 40);
  const timed = nearby.filter(one => one.eventTypeId === eventTypeId && one.allianceIds.length > 0);
  const rowLabel = type.timesRow ?? eventTypeName(eventTypeId);
  let rows: TimesTimelineRow[] = [];
  let end: { dayText: string; timeText: string } | null = null;
  let note = shortDayText(day);
  let days = [day];
  let repeatEveryDays = type.timesRepeatDays ?? null;
  let groupDays: Map<number, number> | null = null;

  if (type.timesPanel === 'day') {
    rows = [{ dayText: shortDayText(day), label: rowLabel, day }];
  } else if (type.timesPanel === 'days') {
    // This cycle's days: the days with a time within three days of the one opened.
    const near = timed.filter(one => Math.abs(one.startDay - day) <= 3);
    days = Array.from(new Set(near.map(one => one.startDay).concat(near.length ? [] : [day]))).sort((left, right) => left - right);
    groupDays = new Map();
    for (const one of near) groupDays.set(one.groupNumber ?? 1, one.startDay);
    rows = days.map(one => ({ dayText: shortDayText(one), label: rowLabel, day: one }));
    note = spanText(days[0] * MINUTES_PER_DAY, (days[days.length - 1] + 1) * MINUTES_PER_DAY);
  } else {
    const run = nearby.find(one => one.eventTypeId === eventTypeId && one.allianceIds.length === 0 &&
      one.startDay <= day && one.endDay >= day);
    if (!run) return null;
    const inRun = timed.filter(one => one.startDay >= run.startDay && one.startDay <= run.endDay);
    const bossDay = inRun.length ? inRun[0].startDay : run.endDay;
    days = [bossDay];
    rows = [
      { dayText: shortDayText(shownDayOf(run.startMinute)), timeText: clockText(run.startMinute), label: type.timesRunRow ?? eventTypeName(eventTypeId) },
      { dayText: shortDayText(bossDay), label: rowLabel, day: bossDay }
    ];
    end = { dayText: shortDayText(shownDayOf(run.endMinute)), timeText: clockText(run.endMinute) };
    note = spanText(run.startMinute, run.endMinute);
    repeatEveryDays = schedules.find(one => one.id === run.scheduleId)?.repeatEveryDays ?? repeatEveryDays;
  }

  const tagOf = (id: string) => allianceTag(id);
  const editableAlliances = timesEditableAlliances();
  // In time order, and at one time the main alliance before its academy.
  const allianceOrder = timesAllianceOrder();
  const placeOf = (id: string) => { const at = allianceOrder.indexOf(id); return at < 0 ? allianceOrder.length : at; };
  const entries: AllianceTimeEntry[] = timed
    .filter(one => days.includes(one.startDay))
    .sort((left, right) => left.startMinute - right.startMinute ||
      placeOf(left.allianceIds[0]) - placeOf(right.allianceIds[0]) || (left.groupNumber ?? 0) - (right.groupNumber ?? 0))
    .map(one => {
      const isOurs = one.allianceIds.some(id => myAllianceIds.includes(id));
      const schedule = schedules.find(each => each.id === one.scheduleId);
      return {
        scheduleId: one.scheduleId, allianceId: one.allianceIds[0], tag: tagOf(one.allianceIds[0]),
        group: one.groupNumber ?? 1, timeText: clockText(one.startMinute),
        timeUtc: (schedule?.startTimeUtc ?? '').slice(0, 5), isOurs,
        isShown: isOurs ? !view.hiddenScheduleIds.has(one.scheduleId) : view.followedScheduleIds.has(one.scheduleId),
        day: one.startDay
      };
    });
  const runKey = eventTypeId + '|' + days[0];
  const mode = view.timesMode?.runKey === runKey ? view.timesMode.mode : 'view';
  const groupCount = Number(type.groupCount ?? 1) || 1;
  const groupLabels = type.timesName === 'trap'
    ? Array.from({ length: groupCount }, (_, index) => eventTypeShortName(eventTypeId) + (index + 1))
    : groupDays ? Array.from({ length: groupCount }, (_, index) => {
      const groupDay = groupDays?.get(index + 1);
      return groupDay === undefined ? `${type.groupWord ?? 'Time'} ${index + 1}` : shortDayText(groupDay);
    }) : undefined;
  const firstDay = days[0];
  openTimes = {
    runKey, eventTypeId, day: firstDay, repeatEveryDays, label: rowLabel,
    dayOfGroup: groupDays ? group => groupDays?.get(group) ?? firstDay : undefined,
    options: {
      groupWord: type.groupWord ?? 'Time', groupCount, entries, mode,
      mayEdit: editableAlliances.length > 0, editableAlliances, draft: view.timesDraft,
      nameStyle: type.timesName ?? 'legion', groupLabels
    }
  };
  const options = openTimes.options;
  const headButtons = options.mayEdit && options.mode !== 'edit'
    ? `<button type="button" class="add-results-top edit-results-top" data-times="edit">${EDIT_ICON}<span>Edit</span></button>` : '';
  return timesPanel({
    eventTypeId, note, backToDay: view.openedFromDay, headButtons,
    bodyHtml: allianceTimesTimeline(options, rows, end, eventTypeColor(eventTypeId)),
    askHtml: allianceTimesAsk(options)
  });
}

function closeTimes(): void {
  view.timesMode = null;
  view.timesDraft = { times: new Map(), removed: new Set(), adding: [], asking: null };
}

// The first alliance and group this person may add that has no time yet: the suggestion
// (Roxanne, 28 Nov: "having them suggested is nice").
function suggestedTime(times: OpenTimes): { allianceId: string; group: number; time: string } | null {
  const first = freeSlots(times.options)[0];
  return first ? { ...first, time: '' } : null;
}

// A tap on the alliance-times rows. Returns whether it was one.
function handleTimesTap(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-times]');
  if (!button || !openTimes) return false;
  // A tap inside the pop-up's box, not on one of its buttons, does nothing.
  if (target.closest('.leave-prompt-box') && !target.closest('button')) return true;
  const [action, value] = (button.dataset.times as string).split('|');
  const times = openTimes;
  const draft = view.timesDraft;
  if (action === 'edit') { closeTimes(); view.timesMode = { runKey: times.runKey, mode: 'edit' }; }
  else if (action === 'choose') view.timesMode = { runKey: times.runKey, mode: 'choose' };
  else if (action === 'done' || action === 'cancel') closeTimes();
  else if (action === 'eye') {
    const entry = times.options.entries.find(one => one.scheduleId === value);
    if (entry?.isOurs) {
      if (view.hiddenScheduleIds.has(value)) view.hiddenScheduleIds.delete(value); else view.hiddenScheduleIds.add(value);
    } else if (entry) {
      if (view.followedScheduleIds.has(value)) view.followedScheduleIds.delete(value); else view.followedScheduleIds.add(value);
    }
  }
  else if (action === 'add') { const next = suggestedTime(times); if (next) draft.adding.push(next); }
  // Add under the short timelines opens editing with a new time ready.
  else if (action === 'add-new') {
    closeTimes();
    view.timesMode = { runKey: times.runKey, mode: 'edit' };
    const next = suggestedTime(times);
    if (next) view.timesDraft.adding.push(next);
  }
  else if (action === 'pick-alliance' || action === 'pick-group') {
    const [, index, picked] = (button.dataset.times as string).split('|');
    const adding = draft.adding[Number(index)];
    if (adding && action === 'pick-group') adding.group = Number(picked);
    if (adding && action === 'pick-alliance') {
      // The picked alliance's first free time, counting the other new rows.
      adding.allianceId = picked;
      const others = { ...times.options, draft: { ...draft, adding: draft.adding.filter(one => one !== adding) } };
      const free = freeSlots(others).filter(slot => slot.allianceId === picked).map(slot => slot.group);
      if (!free.includes(adding.group)) adding.group = free[0] ?? 1;
    }
  }
  else if (action === 'remove') draft.asking = value;
  else if (action === 'ask-cancel') draft.asking = null;
  else if (action === 'ask-remove') {
    // Removed at once once confirmed, as on the profile.
    draft.asking = null;
    draft.times.delete(value);
    void removeAllianceTime(value).then(() => reloadAfterEdit('times')).catch(error => window.alert((error as Error).message));
    return true;
  } else if (action === 'save') {
    void saveTimes(times).catch(error => window.alert((error as Error).message));
    return true;
  }
  draw();
  return true;
}

// The times edited on an alliance's own card (alliance-page.ts): the same schedules the calendar edits.
const cardTimes: { editingId: string | null; typed: Map<string, string>; asking: string | null; isSaving: boolean } =
  { editingId: null, typed: new Map(), asking: null, isSaving: false };

function closeCardTimes(): void {
  cardTimes.editingId = null;
  cardTimes.typed.clear();
  cardTimes.asking = null;
}

function cardTimesEditing(): CardTimesEditing {
  const editable = new Set(timesEditableAlliances().map(one => one.id));
  return { mayEdit: id => editable.has(id), editingId: cardTimes.editingId, typed: cardTimes.typed, asking: cardTimes.asking };
}

// Leaving the alliance's times leaves editing: no page opens in editing mode (notes/standards/editing.md).
function leaveCardTimesWhenGone(): void {
  if (!cardTimes.editingId) return;
  const subPage = openSubPageId();
  const isShown = view.openPage === 'alliance' && (subPage === 'times' || (subPage === 'members' && onComputer())) &&
    allianceFamilyOf(viewedAllianceId()).includes(cardTimes.editingId);
  if (!isShown) closeCardTimes();
}

function handleCardTimesTap(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-card-times]');
  if (!button) return false;
  // A tap inside the pop-up's box, not on one of its buttons, does nothing.
  if (target.closest('.leave-prompt-box') && !target.closest('button')) return true;
  const [action, value] = (button.dataset.cardTimes as string).split('|');
  if (action === 'edit') { closeCardTimes(); cardTimes.editingId = value; }
  else if (action === 'cancel') closeCardTimes();
  else if (action === 'remove') cardTimes.asking = value;
  else if (action === 'ask-cancel') cardTimes.asking = null;
  else if (action === 'ask-remove') {
    cardTimes.asking = null;
    void removeAllianceTime(value).then(() => reloadAfterEdit('times')).catch(error => window.alert((error as Error).message));
    return true;
  } else if (action === 'save') {
    if (cardTimes.isSaving) return true;
    cardTimes.isSaving = true;
    void saveCardTimes().catch(error => window.alert((error as Error).message)).finally(() => { cardTimes.isSaving = false; });
    return true;
  }
  draw();
  return true;
}

// Typing in a card's box keeps what is typed, in UTC, and lights Save without redrawing.
function handleCardTimesTyping(target: HTMLElement): void {
  if (!(target instanceof HTMLInputElement) || !target.dataset.cardTime) return;
  cardTimes.typed.set(target.dataset.cardTime, utcFromShownHour(target.value));
  const save = target.closest('.ap-card')?.querySelector<HTMLButtonElement>('[data-card-times="save"]');
  if (save) save.disabled = false;
}

// The days an alliance's time falls on. An event the whole state has (Foundry, Canyon, Mercenaries): the last day of
// its run on now, or its next one, repeating with it. Bear and Crazy Joe: the days the other alliances play that slot.
function daysOfAllianceTime(eventTypeId: string, group: number | null): { firstDate: string; repeatEveryDays: number | null } | null {
  const today = todayNumber();
  const run = runsBetween(today, today + 60)
    .filter(one => one.eventTypeId === eventTypeId && one.allianceIds.length === 0 && one.endDay >= today)
    .sort((left, right) => left.startDay - right.startDay)[0];
  if (run) {
    return { firstDate: textFromDay(run.endDay), repeatEveryDays: schedules.find(one => one.id === run.scheduleId)?.repeatEveryDays ?? null };
  }
  const other = schedules.find(one => one.eventTypeId === eventTypeId && one.allianceIds && (one.groupNumber ?? 1) === (group ?? 1));
  return other ? { firstDate: other.firstDate, repeatEveryDays: other.repeatEveryDays } : null;
}

async function saveCardTimes(): Promise<void> {
  const userId = person?.userId;
  const allianceId = cardTimes.editingId;
  if (!userId || !allianceId) throw new Error('Sign in to change times.');
  // What is saved now, so a time someone else just added is changed, not added twice.
  schedules = await loadSchedules();
  for (const [key, typed] of Array.from(cardTimes.typed)) {
    const time = cleanTime(typed);
    if (!time) continue;
    const [eventTypeId, words, savedId] = key.split('|');
    const group = groupOfSlot(eventTypeId, words);
    const saved = schedules.find(one => one.id === savedId) ?? savedAllianceTime(schedules, eventTypeId, allianceId, group);
    if (saved && time === (saved.startTimeUtc ?? '').slice(0, 5)) continue;
    if (saved) { await saveAllianceTime(saved.id, { startTimeUtc: time, endTimeUtc: null }, userId); continue; }
    const days = daysOfAllianceTime(eventTypeId, group);
    if (!days) throw new Error(`No alliance has a time for ${eventTypeName(eventTypeId)} yet, so its days are not known.`);
    await setAllianceTime({ eventTypeId, allianceId, group, ...days, startTimeUtc: time }, undefined, userId);
  }
  closeCardTimes();
  await reloadAfterEdit('times');
}

async function saveTimes(times: OpenTimes): Promise<void> {
  const userId = person?.userId;
  if (!userId) throw new Error('Sign in to change times.');
  const draft = view.timesDraft;
  for (const [scheduleId, typed] of Array.from(draft.times)) {
    const entry = times.options.entries.find(one => one.scheduleId === scheduleId);
    const time = cleanTime(typed);
    if (!entry || !time || time === entry.timeUtc) continue;
    await saveAllianceTime(scheduleId, { startTimeUtc: time, endTimeUtc: null }, userId);
  }
  if (draft.adding.length) schedules = await loadSchedules();
  for (const adding of draft.adding) {
    const time = cleanTime(adding.time);
    if (!time) throw new Error('Type a time for every new ' + times.options.groupWord.toLowerCase() + '.');
    const group = times.options.groupCount > 1 ? adding.group : null;
    await setAllianceTime({
      eventTypeId: times.eventTypeId, allianceId: adding.allianceId, group,
      firstDate: textFromDay(times.dayOfGroup?.(adding.group) ?? times.day), repeatEveryDays: times.repeatEveryDays, startTimeUtc: time
    }, savedAllianceTime(schedules, times.eventTypeId, adding.allianceId, group), userId);
  }
  closeTimes();
  await reloadAfterEdit('times');
}

// Typing in a time box keeps what is typed and lights Save, without redrawing.
function handleTimesTyping(target: HTMLElement): void {
  if (!(target instanceof HTMLInputElement) || !target.dataset.timesBox) return;
  const id = target.dataset.timesBox;
  if (id.startsWith('new|')) { const adding = view.timesDraft.adding[Number(id.split('|')[1])]; if (adding) adding.time = target.value; }
  else view.timesDraft.times.set(id, target.value);
  const save = target.closest('.event-tree')?.querySelector<HTMLButtonElement>('[data-times="save"]');
  if (save) save.disabled = false;
}

function openEventMarkup(key: string, day: number, myAllianceIds: string[]): string | null {
  if (key.startsWith('group|')) return groupPanelMarkup(key, myAllianceIds);

  // A run's key is its schedule and its date. A phase bar adds the phase on the end,
  // so the run is the one whose whole key starts the bar's key.
  const nearby = runsBetween(day - 40, day + 40);
  const occurrence = nearby.find(one => one.key === key) ??
    nearby.find(one => key.startsWith(one.key + '|'));
  if (!occurrence) return null;
  // Bear Hunt, Crazy Joe and Mercenaries open their short timeline, from the event or from one alliance's time.
  if (eventTypeById(occurrence.eventTypeId)?.timesPanel) return timesPanelMarkup(occurrence.eventTypeId, occurrence.startDay, myAllianceIds);

  const tree = buildEventTree(occurrence, nearby, {
    phasesByEventType, stepsByEventType: eventStepsByEventType, minutesFromTime,
    partOfByEventTypeId, nameOf: eventTypeName, stageNameOf: eventTypeStageName, shortNameOf: eventTypeShortName,
    phaseNameOf: phaseName, stepLabel, dayNameOf,
    phaseNoteOf: phaseNote, stepNoteOf: stepNote, stepDetailOf: stepDetail, timesInLine: showsTimesInLine,
    pointSourceIdsForDay: (eventTypeId, dayNumber) =>
      pointSourcesForDay(eventTypeId, dayNumber).map(source => source.id),
    hasOwnPoints: (eventTypeId, dayNumber) =>
      pointSourcesForDay(eventTypeId, dayNumber).some(source => source.dayNumber === dayNumber),
    openingsOf: partOpenings, festivalPartKindOf: festivalPartKind,
    marksOpeningsByLabel: eventTypeId => eventTypeById(eventTypeId)?.windowMark === 'label',
    pickedRowKey: view.pickedRowKey,
    tappedKey: view.tappedKey,
    tappedMinute: view.tappedMinute
  });

  // Each alliance's own times for this event over these days.
  const allianceTimes = occurrence.allianceIds.length === 0
    ? nearby.filter(other => other.eventTypeId === occurrence.eventTypeId &&
        other.allianceIds.length > 0 &&
        other.allianceIds.some(id => myAllianceIds.includes(id)) &&
        other.startDay >= occurrence.startDay && other.startDay <= occurrence.endDay)
      .sort((left, right) => left.startMinute - right.startMinute)
    : [];

  const dayInEvent = Math.min(Math.max(day - occurrence.startDay + 1, 1), occurrence.lengthDays);

  // Any part of State of Power (its stages and Castle Battle) opens the whole event,
  // whichever part was tapped.
  const wholeEventTypeId = wholeEventTypeOf(occurrence.eventTypeId);
  const wholeMembers = wholeEventTypeId ? familyOccurrences(occurrence, nearby, partOfByEventTypeId) : [];
  const wholeEvent = wholeMembers.length ? {
    eventTypeId: wholeEventTypeId,
    startMinute: Math.min(...wholeMembers.map(member => member.startMinute)),
    endMinute: Math.max(...wholeMembers.map(member => member.endMinute))
  } : undefined;

  view.rewardView.ownBand = ownRewardBands();
  const times = timesOf(occurrence, tree, nearby, myAllianceIds);
  // A result being edited picks players with the search: the state's players are read ahead.
  if ((view.editing ?? '').startsWith('add-result|')) statePlayers();
  const resultsOptions = {
    context: workContext(), eventTypeId: occurrence.eventTypeId, runDate: resultRunDate(occurrence, nearby),
    stateNumber: Number(STATE_NUMBER), isSwitchedOff: resultsSwitchedOff,
    canRecord: canRecordResults(occurrence, wholeEvent?.startMinute ?? occurrence.startMinute, nearby),
    roundsFought: roundsFoughtIn(occurrence),
    playerOf,
    // Our alliance's legions whose time has passed (Foundry): only those can get a result.
    legionsPlayed: times ? nearby.filter(one => one.eventTypeId === occurrence.eventTypeId && one.startDay === times.day &&
        one.allianceIds.includes(view.myAllianceId ?? '') && one.startMinute <= nowMinute())
      .map(one => String(one.groupNumber ?? 1)).sort() : []
  };
  // A guest sees the event's own info and packs only: no alliance times, legions, results, plans or own entries
  // (Roxanne, 7 Dec).
  const isGuest = seesAsGuest(person);
  return eventPanel(occurrence, {
    tree, day, dayOfEvent: dayInEvent,
    allianceTags: !isGuest && occurrence.allianceIds.length
      ? ' · ' + occurrence.allianceIds.filter(id => myAllianceIds.includes(id)).map(allianceTag).join(', ')
      : '',
    allianceTimes: isGuest ? [] : allianceTimes,
    allianceTagsOf: other => other.allianceIds.filter(id => myAllianceIds.includes(id))
      .map(allianceTag).join(', '),
    rewardView: view.rewardView,
    changeNote: occurrence.note,
    backToDay: view.openedFromDay,
    openTab: view.openInfoTab,
    headPencils: headPencilsOf(occurrence) + (isGuest ? '' : addResultsHead(resultsOptions)),
    tierLineHtml: isGuest ? '' : tierLineOf(occurrence),
    editFormHtml: headFormOf(occurrence),
    fortBattlesHtml: !isGuest && occurrence.eventTypeId === 'fortress-battles'
      ? fortBattlesHtmlOf(occurrence.startDay, occurrence.endDay, myAllianceIds) : '',
    resultsHtml: isGuest ? '' : (fillResultPictures(), resultsTab(resultsOptions)),
    tabActions: isGuest ? {} : { results: resultsTabActions(resultsOptions) },
    firstRowPlan: isGuest ? undefined : wholeEvent?.eventTypeId === 'svs' ? svsOpponentRow(resultsOptions.runDate) : planFirstRow({
      eventTypeId: occurrence.eventTypeId, allianceId: view.myAllianceId, note: planNoteOf(occurrence.eventTypeId),
      mayEdit: Boolean(view.myAllianceId) && leadsAlliance(person, view.myAllianceId as string),
      isEditing: view.editing === planNoteEdit(occurrence.eventTypeId)
    }),
    wholeEvent,
    timesAt: times && !isGuest ? {
      label: times.label, head: allianceTimesHead(times.options, EDIT_ICON),
      rows: (line, dot) => allianceTimesRows(times.options, line, dot)
    } : undefined,
    timesAskHtml: times && !isGuest ? allianceTimesAsk(times.options) : '',
    personalHtml: isGuest || eventTypeById(occurrence.eventTypeId)?.noPersonalEntry ? '' : personalEntryForm({
      occurrence, category: categoryOf(occurrence.eventTypeId), userId: person?.userId ?? null,
      entries: person ? rowsOf('personal_entries') : []
    }),
    // Showdown's score is its Results tab (showdown-result.ts).
    scoreHtml: ''
  });
}

// The SvS's Matchmaking line: the opponent under its name, set there by admins (svs-opponent.ts).
function svsOpponentRow(runDate: string) {
  const { resultId, state } = svsOpponentOf(runDate);
  return svsOpponentFirstRow({
    runDate, resultId, opponentState: state, mayEdit: isAdmin(person), isEditing: view.editing === svsOpponentEdit(runDate)
  });
}

// The battles of the fortress phase whose battle day falls in these days.
function fortBattlesHtmlOf(firstDay: number, lastDay: number, myAllianceIds: string[]): string {
  const count = { firstBattleDay: firstFortBattleDay, firstSeason: FIRST_FORT_SEASON };
  for (let day = firstDay; day <= lastDay; day++) {
    const fortDay = fortPhaseOfDay(day, count);
    if (!fortDay) continue;
    const fortKey = (battle: { phase: number; fort: string }) =>
      'fort|' + fortDay.season + '|' + battle.phase + '|' + battle.fort;
    return fortBattlesSection({
      battleDay: day, phase: fortDay.phase, myAllianceIds,
      battles: fortBattlesOnDay(day, count, fortAssignments),
      // State managers, admins and R4s set who holds each fort and when its battle starts.
      pencilFor: battle => plansForts(person) ? pencilButton(fortKey(battle), 'Change this fort') : '',
      formFor: battle => {
        if (view.editing !== fortKey(battle)) return '';
        const held = fortAssignments.find(one =>
          one.season === fortDay.season && one.phase === battle.phase && one.fort === battle.fort);
        return fortForm(fortKey(battle), fortFullName(battle.fort), alliancesStillHere(alliances),
          battle.allianceId, held?.battleTimeUtc ?? null, held?.creditedTo ?? '');
      }
    });
  }
  return '';
}

// Who holds each fort on the map (her, 19 Dec 00:45): from the battle's Friday to that Sunday, the phase just fought;
// the rest of the week, the next phase if it is planned, and nothing if it is not.
function fortHoldersNow(): Record<string, string> {
  if (!Number.isFinite(firstFortBattleDay)) return {};
  const today = todayNumber();
  const lastBattle = firstFortBattleDay + Math.floor((today - firstFortBattleDay) / 7) * 7;
  const place = fortPlaceOf(today - lastBattle <= 2 ? lastBattle : lastBattle + 7);
  const holders: Record<string, string> = {};
  for (const one of fortAssignments) if (one.season === place.season && one.phase === place.phase && one.allianceId) holders[one.fort] = one.allianceId;
  return holders;
}

// The battle day of the fortress phase being played: the first that has not passed.
function playedFortBattleDay(): number {
  const today = todayNumber();
  const seasonStart = seasonStartFor(today, firstFortBattleDay);
  const phase = Math.min(FORT_PHASES, Math.max(1, phaseOf(today + 6, seasonStart)));
  return battleDayOf(seasonStart, phase);
}

// The season and phase of a battle day.
function fortPlaceOf(battleDay: number): { seasonStart: number; season: number; phase: number } {
  const seasonStart = seasonStartFor(battleDay, firstFortBattleDay);
  return {
    seasonStart,
    season: seasonNumberOf(seasonStart, firstFortBattleDay, FIRST_FORT_SEASON),
    phase: phaseOf(battleDay, seasonStart)
  };
}

// The fortress board for the phase on screen: the one moved to (by swiping, the arrow
// keys or a phase in the Season table), else the one being played. Without the
// season's first battle day there is nothing to count from.
// The phase picked, a card with its season, phase and days inside; the pin marks the phase being played. A computer
// shows the phases before and after it on each side, smaller, with the arrows on the outer sides (Roxanne, 7 Dec: "on
// the PC it would make sense to see 3 phases at a time, with the current/selected one in the middle", then "<> on the
// sides of the smaller cards and the season and phase written inside the card, with the week below"); a phone shows
// the picked one and swipes. Once the phase being played is out of sight, the Transfers Timeline's way-back tab takes
// you back to it, on the side it is on.
function fortressBoardMarkup(): string {
  if (Number.isNaN(firstFortBattleDay)) return '';
  const playedDay = playedFortBattleDay();
  const pickedDay = view.fortressBattleDay ?? playedDay;
  // From registration to the battle, as Fortress Battles' schedule runs (four days).
  const fortRunDays = schedules.find(one => one.eventTypeId === 'fortress-battles')?.lengthDays ?? 4;
  const board = (battleDay: number, isSide: boolean) => {
    const place = fortPlaceOf(battleDay);
    const editing = !isSide && fortPhaseEdit.isOpen && plansForts(person)
      ? { season: place.season, seasonStart: place.seasonStart, style: 'chips' as const, alliances, brush: '',
          openPlace: view.fortressOpenPlace, addAlliance: !isAdmin(person) ? undefined : view.fortAddingAlliance ? 'typing' as const : 'closed' as const } : null;
    return fortressBoard({
      season: place.season, phase: place.phase, battleDay,
      assignments: fortAssignments.filter(one => one.season === place.season && one.phase === place.phase),
      previousAssignments: place.phase > 1
        ? fortAssignments.filter(one => one.season === place.season && one.phase === place.phase - 1)
        : [],
      // With no plan published for the season, the rewards only, no empty pills (Roxanne, 8 Dec).
      showsAlliances: !seesAsGuest(person) && !limitedView() && fortAssignments.some(one => one.season === place.season),
      isPlayedPhase: battleDay === playedDay, isSide, weekText: dayRangeText(battleDay - fortRunDays + 1, battleDay),
      editing, actions: isSide || !plansForts(person) ? '' : fortPhaseEdit.buttons()
    });
  };
  // Out of sight: on a computer beyond the three cards, on a phone anything but the picked one (fortress.css hides the
  // computer's tab on a phone and the phone's on a computer).
  const playedPhase = fortPlaceOf(playedDay).phase;
  const sideOf = (shown: number) => Math.abs(playedDay - pickedDay) <= shown * 7 ? null
    : playedDay < pickedDay ? 'on-left' as const : 'on-right' as const;
  const wayBack = (shown: number, place: string) => {
    const side = sideOf(shown);
    return side ? wayBackTab(`Phase ${playedPhase}`, `data-fortress-phase-day="${playedDay}" data-shown="${place}"`, side) : '';
  };
  // Each phase is a card like the Transfers Timeline's: its head a band in the event's colour (Roxanne, 7 Dec: "make
  // cards for each phase and have the card centered", then "make the card like the transfer cards, purple top, white
  // text", "a deeper purple").
  const card = (battleDay: number, isSide: boolean, place: string) =>
    `<div class="fort-phase-card glass ${place}">${board(battleDay, isSide)}</div>`;
  // On a computer each arrow carries the way back under it, on the side the phase being played went off, as on the
  // Transfers Timeline (Roxanne, 7 Dec: "so then the fortress should go under the arrows too").
  const computerWayBack = wayBack(1, 'computer');
  const side = (step: number, label: string, icon: string, where: string) =>
    `<div class="fort-phase-side ${where}"><button type="button" class="step-arrow" data-fortress-step="${step}"` +
    ` aria-label="${label}">${icon}</button>${computerWayBack.includes(where === 'left' ? 'on-left' : 'on-right') ? computerWayBack : ''}</div>`;
  // The leads' buffs for the picked phase sit in the side panel; with none to move the phases sit in the middle alone
  // (Roxanne, 8 Dec: "there will be phases where no leads have to move and the we display the phase centered").
  const pickedPlace = fortPlaceOf(pickedDay);
  const leads = seesAsGuest(person) || limitedView() ? '' : leadBuffsCard({
    phase: pickedPlace.phase, battleDay: pickedDay, leads: rallyLeads, players: statePlayers(), now: Date.now(),
    assignments: fortAssignments.filter(one => one.season === pickedPlace.season && one.phase === pickedPlace.phase)
  });
  // The arrows sit in the page's edges, so they belong to the whole layout, not to the cards' row.
  return `<div class="fort-phase-layout${leads ? ' with-leads' : ''}">` + side(-1, 'Phase before', ARROW_LEFT, 'left') +
    '<div class="fort-phase-row">' +
    card(pickedDay - 7, true, 'before') + card(pickedDay, false, 'picked') + card(pickedDay + 7, true, 'after') +
    // Not while editing, as on Season: it would lie over a fort to be tapped.
    (fortPhaseEdit.isOpen ? '' : wayBack(0, 'phone')) + '</div>' + leads + side(1, 'Phase after', ARROW_RIGHT, 'right') + '</div>' + fortProblemLine();
}

// The Fortress tabs carry the phase and season on screen, so no row is spent on them: they follow the arrows, and the
// Season tab names the season being planned while editing (Roxanne, 8 Dec: "the tab would include the phase and
// season number", "change as we navigate").
function fortressTabLabels(): Record<string, string> {
  if (Number.isNaN(firstFortBattleDay)) return {};
  const place = fortPlaceOf(view.fortressBattleDay ?? playedFortBattleDay());
  const season = onComputer() && fortPlans.planning && fortPlans.season !== null ? fortPlans.season : place.season;
  return { phase: `Phase ${place.phase}`, season: `Season ${season}` };
}

// Fortress › Leads (her, 16 Dec): an R4 keeps their alliance's leads (its academy's and those linked to it too); admins
// and state managers every alliance's.
function keepsLeadsOf(allianceId: string): boolean {
  if (managesState(person)) return true;
  const alliance = alliances.find(one => one.id === allianceId);
  const family = [allianceId, alliance?.mainAllianceId, alliance?.connectedToId].filter((id): id is string => Boolean(id));
  return Boolean(person?.roles.some(one => one.role === 'alliance_manager' && one.allianceId && family.includes(one.allianceId)));
}
function leadsViewer(): boolean {
  return managesState(person) || Boolean(person?.roles.some(one => one.role === 'alliance_manager'));
}
function fortressLeadsMarkup(): string {
  if (!leadsViewer()) return '';
  return fortLeadsPage({ alliances, leads: rallyLeads, canEdit: keepsLeadsOf, canAddAlliance: managesState(person),
    players: statePlayers(), addedAllianceIds: (workChoices.get('leads-added') ?? '').split(',').filter(Boolean),
    addingAlliance: workChoices.get('leads-adding-alliance') === 'yes', addingTo: workChoices.get('leads-add') ?? '',
    addRole: workChoices.get('leads-add-role') ?? '', addNote: workChoices.get('leads-add-note') ?? '' }) + fortProblemLine();
}

// The alliances a typed tag matches, among those not on the Leads page yet: the same tag first, then the same letters in
// any case, then those that start with it.
function leadsAllianceMatches(typed: string): Alliance[] {
  const shownIds = new Set(rallyLeads.map(one => one.allianceId).concat((workChoices.get('leads-added') ?? '').split(',')));
  const free = alliancesStillHere(alliances).filter(one => !one.isMain && !shownIds.has(one.id));
  const text = typed.trim();
  if (!text) return [];
  const exact = free.filter(one => one.tag === text);
  if (exact.length) return exact;
  const sameLetters = free.filter(one => one.tag.toLowerCase() === text.toLowerCase());
  if (sameLetters.length) return sameLetters;
  return free.filter(one => one.tag.toLowerCase().startsWith(text.toLowerCase()) || one.name.toLowerCase().includes(text.toLowerCase()));
}

function addLeadsAlliance(allianceId: string): void {
  const added = (workChoices.get('leads-added') ?? '').split(',').filter(Boolean);
  workChoices.set('leads-added', [...added, allianceId].join(','));
  workChoices.set('leads-adding-alliance', '');
  draw();
}

// An alliance's Add panel closed, its box emptied.
function closeAddLead(): void {
  workChoices.delete('leads-add');
  workChoices.delete('leads-add-note');
  forgetPlayerSearch(LEADS_ADD_SEARCH);
}

// Add alliance, each alliance's Add and its role, Add, and a lead's role switched (Fortress › Leads).
async function leadsAction(action: string): Promise<void> {
  const [what, first, second] = action.split('|');
  if (what === 'alliance') {
    const opening = workChoices.get('leads-adding-alliance') !== 'yes';
    workChoices.set('leads-adding-alliance', opening ? 'yes' : '');
    draw();
    if (opening) window.requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[data-leads-alliance-box]')?.focus());
    return;
  }
  if (what === 'alliance-add') {
    const box = document.querySelector<HTMLInputElement>('[data-leads-alliance-box]');
    const found = leadsAllianceMatches(box?.value ?? '');
    if (found.length === 1) addLeadsAlliance(found[0].id);
    else box?.focus();
    return;
  }
  if (what === 'add') {
    const opening = workChoices.get('leads-add') !== first;
    closeAddLead();
    if (opening) workChoices.set('leads-add', first);
    draw();
    if (opening) focusPlayerSearch(LEADS_ADD_SEARCH);
    return;
  }
  if (what === 'role') { workChoices.set('leads-add-role', first); draw(); return; }
  if (!person) return;
  if (what === 'switch') {
    const lead = rallyLeads.find(one => one.id === Number(first));
    if (!lead || !keepsLeadsOf(lead.allianceId)) return;
    try {
      await saveRow('rally_leads', { id: lead.id, tier: lead.tier === 'castle' ? 'turret' : 'castle',
        updated_by: person.userId, updated_at: new Date().toISOString() });
      await rereadTables('rally_leads');
    } catch (problem) { fortPlansProblem(problem); }
    draw();
    return;
  }
  if (what !== 'confirm' || !keepsLeadsOf(first)) return;
  const player = playerSearchChoice(LEADS_ADD_SEARCH);
  if (!player) { workChoices.set('leads-add-note', 'Pick the player from the list.'); draw(); return; }
  if (rallyLeads.some(one => one.inGameId === player.id && one.allianceId === first)) {
    workChoices.set('leads-add-note', `${player.name} is already a lead.`);
    draw();
    return;
  }
  try {
    await saveRow('rally_leads', { alliance_id: first, in_game_name: player.name, in_game_id: player.id,
      tier: second === 'castle' ? 'castle' : 'turret', sort_order: rallyLeads.length,
      updated_by: person.userId, updated_at: new Date().toISOString() });
    closeAddLead();
    await rereadTables('rally_leads');
  } catch (problem) {
    workChoices.set('leads-add-note', problem instanceof Error ? problem.message : String(problem));
  }
  draw();
}

function fortProblemLine(): string {
  return fortSaveProblem ? `<p class="form-message">${escapeForPage(fortSaveProblem)}</p>` : '';
}

// State managers, admins and R4s plan the forts: the pencil switches picking in place on.
function fortressPencil(): string {
  return plansForts(person)
    ? `<button type="button" class="edit-button${view.fortressEditing ? ' on' : ''}" data-fortress-edit title="Plan the forts">` +
      `${EDIT_ICON}<span><span class="words">Edit</span></span></button>`
    : '';
}

// ---------- Fortress Season's plans (Roxanne, 7 and 8 Dec; supabase/fort-drafts.sql) ----------
// Not editing, Season shows the season's plan with only Edit in its title row ("we shouldn't see anything like drafts
// if we're not editing the season"). Edit opens planning: which season is planned, this one or the next ("i am not
// planning for the current one, but for the next one"); the drafts, the person's own and the shared ones; + New draft;
// on the open draft Share, Publish, Delete; then Cancel and Save, which leave planning. The open draft is edited
// straight away, each alliance a dropdown (her pick). Publishing asks first and changes only the phases still to come
// ("anything that already happened can't be changed even if we load a new plan"). No "Published" in the bar (her,
// 8 Dec: no purpose, the page shows it when not editing).
const fortPlans = {
  // The season planned: publishing and a new draft go to it. Drafts themselves belong to no season.
  season: null as number | null,
  loading: false,
  drafts: null as FortDraft[] | null,
  // Planning, after Edit.
  planning: false,
  // A shared draft looked at without editing (her, 17 Dec 02:58: "an eye icon and the name of it ... before edit, so I
  // can tap on it and view it without actually editing"), or null for the season's own plan.
  viewing: null as number | null,
  // Not editing, the season table as the lines instead of the alliances and rewards (her, 17 Dec 02:59).
  asBars: false,
  open: null as number | null,
  // A plan seen as its places (1ST) or as our tags (DVL), places first (Roxanne, 8 Dec: "I would put first as default").
  showsPlaces: true,
  // Every draft as it was when Edit was pressed, for Cancel.
  snapshot: null as Map<number, { content: Record<string, FortDraftEntry>; places: Record<string, string> }> | null,
  // The open draft's name as it is being typed, until its box is left.
  typedName: null as null | { id: number; value: string },
  // Drafts renamed while planning, each with the name it has in the database: Save writes the new names, Cancel
  // puts these back (Roxanne, 9 Dec: "the name is saved when we hit save, cancel cancels it").
  renamed: new Map<number, string>(),
  asking: null as null | { action: 'publish' | 'delete'; id: number }
};

// The drafts, read once: they belong to no season ("they can be the same season after season").
function fortPlansLoad(): void {
  if (fortPlans.drafts !== null || fortPlans.loading) return;
  fortPlans.loading = true;
  readFortDrafts().then(drafts => {
    fortPlans.drafts = drafts;
    fortPlans.loading = false;
    draw();
  }).catch(problem => {
    fortPlans.loading = false;
    fortPlans.drafts = [];
    fortSaveProblem = problem instanceof Error ? problem.message : String(problem);
    draw();
  });
}

function openFortDraft(): FortDraft | null {
  return fortPlans.drafts?.find(one => one.id === fortPlans.open) ?? null;
}

// The places of a generic plan (Roxanne, 8 Dec): the main alliances, their academies (lowercase, as dvl is DVL's
// academy) and the others phase 1 needs to take all 12 forts.
const MAIN_PLACES = ['1ST', '2ND', '3RD', '4TH'];
const EXTRA_PLACES = ['EXTRA 1', 'EXTRA 2', 'EXTRA 3', 'EXTRA 4'];
const PLACE_NAMES = [...MAIN_PLACES, ...MAIN_PLACES.map(name => name.toLowerCase()), ...EXTRA_PLACES];

// Each place drawn as an alliance with no colours, its tag the place's name; an academy's main is its main place.
const PLACE_ALLIANCES: Alliance[] = PLACE_NAMES.map((name, index) => ({
  // An extra's pill and totals row read EX1 to EX4: "EXTRA 1" does not fit a pill.
  id: '@' + name, name, tag: name.replace('EXTRA ', 'EX'), sortOrder: index, baseColor: null, secondColor: null, accentColor: null, logoFile: null,
  // The four main places are the plan's main alliances, so they sit where main alliances do in every list.
  leftOn: null, isMain: MAIN_PLACES.includes(name), isStateAlliance: false, mainAllianceId: MAIN_PLACES.includes(name.toUpperCase()) && name !== name.toUpperCase() ? '@' + name.toUpperCase() : null,
  // An extra counts for its main place, as an academy does (her, 16 Dec 23:03: "first ... will account for everything
  // that is on first with uppercase, first with lowercase, and ext one"): EX1 for 1ST, EX2 for 2ND, and so on.
  connectedToId: EXTRA_PLACES.includes(name) ? '@' + MAIN_PLACES[EXTRA_PLACES.indexOf(name)] : null
}));
rememberPlaceAlliances(PLACE_ALLIANCES);

// The places in the colours of the alliances they stand for, so they are told apart at a glance (Roxanne, 8 Dec: "i
// need different colours tho for 1st and all of that to see them better"); a place standing for nobody stays plain.
// Since 16 Dec 23:57 every place takes its family's colour, the one of its lines (placeColour), whoever it stands for:
// "otherwise how ... would I be able to follow it on the rewards?"
function colourPlaces(places: Record<string, string>): void {
  void places;
  PLACE_ALLIANCES.forEach((place, index) => {
    place.baseColor = placeColour(index % MAIN_PLACES.length, Math.floor(index / MAIN_PLACES.length));
    place.secondColor = null;
    place.accentColor = null;
  });
}

// Which of our alliances each place is: the plan's own choice, else the site's order for the main places; an academy
// place is its main place's academy; an extra is whatever was picked for it, or nobody.
function resolvedPlaces(draft: FortDraft | null, season?: number): Record<string, string> {
  // 1ST to 4TH follow the SvS prep ranking of the season planned, so they swap when it changes (her, 17 Dec 00:15-00:16).
  // Since 17 Dec 00:19 the ranking alone decides them: the ranking's table holds only the academies' and extras' choices.
  const ranked = prepRankedMainIds(season);
  const mains = inAllianceOrder(alliancesStillHere(alliances)).filter(one => one.isMain)
    .sort((left, right) => rankOf(ranked, left.id) - rankOf(ranked, right.id));
  const resolved: Record<string, string> = {};
  MAIN_PLACES.forEach((name, index) => { resolved[name] = mains[index]?.id ?? ''; });
  for (const name of MAIN_PLACES) {
    // An academy place: the one picked for it (her, 16 Dec 22:21: "let me set 1st"), else its main place's academy.
    const academy = inAllianceOrder(alliancesStillHere(alliances)).filter(one => one.mainAllianceId === resolved[name])[0];
    resolved[name.toLowerCase()] = draft?.places[name.toLowerCase()] ?? academy?.id ?? '';
  }
  for (const name of EXTRA_PLACES) resolved[name] = draft?.places[name] ?? '';
  // The order of the alliances in the totals, kept with the plan.
  if (draft?.places.order) resolved.order = draft.places.order;
  return resolved;
}

function rankOf(ranked: string[], id: string): number {
  return ranked.includes(id) ? ranked.indexOf(id) : ranked.length;
}

// The main alliances in the order of the SvS prep ranking of the season being planned (the season on screen otherwise).
// The ranking of the season given, else of the season planned (a draft looked at uses the season on screen).
function prepRankedMainIds(seasonShown?: number): string[] {
  const season = seasonShown ?? fortPlans.season ?? fortPlaceOf(playedFortBattleDay()).season;
  const firstDay = fortBattleDayOf(season, 1);
  if (firstDay === null) return [];
  return seasonPrepOrder(rowsOf('results'), rowsOf('result_details'), inAllianceOrder(alliancesStillHere(alliances)),
    fortPlaceOf(firstDay).seasonStart);
}

// While the plan shows its places, an alliance that stands at one reads as that place: DVL as 1ST, its academy as
// 1st, and so on (Roxanne, 9 Dec: "On edit swapping from Tag to 1st should also change the tags from DVL to 1ST and
// so on"); an alliance at no place keeps its tag. Seeing tags, a place reads as the alliance it stands for.
function shownAs(allianceId: string, places: Record<string, string>): string {
  if (!allianceId) return allianceId;
  if (allianceId.startsWith('@')) return fortPlans.showsPlaces ? allianceId : places[allianceId.slice(1)] || allianceId;
  if (!fortPlans.showsPlaces) return allianceId;
  const place = PLACE_NAMES.find(name => places[name] === allianceId);
  return place ? '@' + place : allianceId;
}

// Who a reward is for, shown the same way as the holders, so one alliance has one row in the totals; "shared with the
// state" and "the holder" stay as they are.
function creditShownAs<Credit extends string | null | undefined>(creditedTo: Credit, places: Record<string, string>): Credit | string {
  return creditedTo && creditedTo !== SHARED_WITH_STATE ? shownAs(creditedTo, places) : creditedTo;
}

// A draft's buildings as the season's assignments, to draw them the same way: as its places, or as the alliances its
// places stand for; a place standing for nobody stays as its place (her, 8 Dec: "if we didn't set a name it stays as
// ex1/2/3/4").
function draftAssignments(draft: FortDraft, season: number): FortAssignment[] {
  const places = resolvedPlaces(draft, season);
  return Object.entries(draft.content).map(([key, entry]) => {
    const [fort, phase] = key.split('|');
    const allianceId = shownAs(entry.allianceId, places);
    return { id: 0, season, phase: Number(phase), fort, allianceId, creditedTo: creditShownAs(entry.creditedTo, places), reservedForLeads: 0,
      battleTimeUtc: null };
  }).filter(one => one.allianceId);
}

// Publishing writes the whole season, every phase (her, 16 Dec: "you publish it fully").

// The title row's controls: Edit alone when not planning; while planning everything sits on this one row, so the
// table stays where it is when only viewed (Roxanne, 9 Dec: "can't we do all of that on only one row"): the season
// planned (the site's two-way switch), how the plan is seen, the drafts as a drop-down, the open draft's actions and,
// at the end of Season's area, Cancel and Save.
function fortPlansBar(current: number, shown = current): string {
  // How the plan is seen, next to the season: places or our tags (her, 8 Dec: "it should be an option right next to the
  // season ... let us pick how we plan"), named Rank and Tag (her, 17 Dec 00:19).
  const showButton = (word: string, places: boolean) => `<button type="button" aria-pressed="${fortPlans.showsPlaces === places}"` +
    (fortPlans.showsPlaces === places ? '' : ` data-fort-places-show="${places ? 'places' : 'tags'}"`) + `>${escapeForPage(word)}</button>`;
  if (!fortPlans.planning) {
    // Before Edit (her, 17 Dec 03:01: "the view the drafts, then the switch, then the edit"): each shared draft with an
    // eye and its name, lit while it is on screen; the switch between the table and the bars; Edit.
    // Only for a season with nothing published, to see the options (her, 17 Dec 03:17).
    const viewButtons = fortSeasonHasPlan(shown) ? '' : (fortPlans.drafts ?? []).filter(draft => draft.isShared).map(draft =>
      `<button type="button" class="quiet-word fp-draft-view" aria-pressed="${fortPlans.viewing === draft.id}" ` +
      `data-fort-draft-view="${draft.id}">${eyeIcon()}<span class="words">${escapeForPage(draft.title || 'Draft')}</span></button>`).join('');
    const lookButton = (word: string, bars: boolean) => `<button type="button" aria-pressed="${fortPlans.asBars === bars}"` +
      (fortPlans.asBars === bars ? '' : ` data-fort-season-look="${bars ? 'bars' : 'table'}"`) + `>${escapeForPage(word)}</button>`;
    // A draft looked at is seen by rank or as the alliances its ranks stand for (her, 17 Dec 03:25: "I made it with the
    // rank ... but I also need to see what that translates to in alliances").
    const viewingShown = Boolean(viewButtons) && fortPlans.viewing !== null;
    const rankOrTag = viewingShown ? '<div class="segmented time-switch prediction-pair fp-season-pick" role="group" aria-label="Seen as">' +
      showButton('Rank', true) + showButton('Tag', false) + '</div>' : '';
    return '<div class="bt-drafts fp-season-tools">' + viewButtons + rankOrTag +
      '<div class="segmented time-switch prediction-pair fp-season-pick" role="group" aria-label="Season shown as">' +
      lookButton('Rewards', false) + lookButton('Bars', true) + '</div>' +
      `<button type="button" class="edit-button" data-fort-plan="edit|">${EDIT_ICON}<span><span class="words">Edit</span></span></button></div>`;
  }
  const seasonButton = (season: number) => `<button type="button" aria-pressed="${fortPlans.season === season}"` +
    (fortPlans.season === season ? '' : ` data-fort-plan="season|${season}"`) + `>${season === current ? 'Current' : 'Next'}</button>`;
  return '<div class="bt-drafts"><div class="segmented time-switch prediction-pair fp-season-pick" role="group" aria-label="Season planned">' +
    seasonButton(current) + seasonButton(current + 1) + '</div>' +
    '<div class="segmented time-switch prediction-pair fp-season-pick" role="group" aria-label="Plan with">' +
    showButton('Rank', true) + showButton('Tag', false) + '</div>' + fortDraftsPick() + fortDraftActs() + '<div class="bt-draft-acts">' +
    `<button type="button" class="quiet-word cancel" data-fort-plan="cancel|">${CANCEL_ICON}<span class="words">Cancel</span></button>` +
    `<button type="button" class="quiet-word confirm" data-fort-plan="save|">${SAVE_ICON}<span class="words">Save</span></button></div></div>`;
}

// While planning, under the title row: the drafts as the SvS drafts bar draws them (the open one lit, a lock on a
// private one) and + New draft; at the end the open draft's Share, Publish and Delete.
// The drafts as a drop-down (Roxanne, 9 Dec: "instead of like writing all the names of the drafts, we just put a
// drop down"): the season's own plan, each draft by its name, and a new one.
function fortDraftsPick(): string {
  const wordsOf = (draft: FortDraft) => (draft.title || 'Draft') + (draft.isShared ? '' : ' (private)');
  const open = openFortDraft();
  // The season's published plan is a choice only when there is one (Roxanne, 9 Dec: "if we have nothing we show
  // nothing").
  const offersPlan = fortSeasonPlanOffered(fortPlans.season);
  // The site's pop-up pick (battle-common.css, as the Invites status), not the device's list (Roxanne, 9 Dec: "make
  // the dropdown in the site style not windows98").
  const choice = (value: string, words: string, picked: boolean) =>
    `<button type="button" class="bt-opt${picked ? ' on' : ''}" role="menuitemradio" aria-checked="${picked}"` +
    ` data-fort-draft-choose="${value}"><span class="bt-ow"><span>${escapeForPage(words)}</span></span>${picked ? TICK : ''}</button>`;
  // Nothing published and no draft yet: nothing to pick from, only a draft to start.
  if (!open && !offersPlan) {
    return '<button type="button" class="text-input fp-draft-pick" data-fort-draft-choose="new">+ New draft</button>';
  }
  // While planning the open draft's name is typed in place (the editing standard: a box in the space the value
  // already has, nothing shifts; Roxanne, 9 Dec: "we should just be able to edit in place the name too when we're
  // editing"): the pick keeps its look and its size, the name in it is the box, the arrow beside it opens the list.
  const name = open ? (fortPlans.typedName?.id === open.id ? fortPlans.typedName.value : open.title || 'Draft') : '';
  const button = open
    ? '<span class="text-input opens-list fp-draft-pick naming">' +
      `<input id="fort-draft-name" class="fp-draft-name" type="text" value="${escapeForPage(name)}" size="${Math.max(3, name.length)}"` +
      ` maxlength="40" data-fort-draft-name="${open.id}" autocomplete="off" spellcheck="false" aria-label="Draft name">` +
      (open.isShared ? '' : '<span class="fp-draft-private">(private)</span>') +
      `<button type="button" class="fp-draft-arrow" data-fort-draft-open aria-haspopup="menu" aria-expanded="${view.fortDraftsOpen}"` +
      ' aria-label="Drafts"></button></span>'
    : `<button type="button" class="text-input opens-list fp-draft-pick" data-fort-draft-open aria-haspopup="menu"` +
      ` aria-expanded="${view.fortDraftsOpen}" aria-label="Draft">Season plan</button>`;
  return '<span class="bt-pick-at fp-draft-pick-at">' + button +
    (view.fortDraftsOpen ? '<div class="bt-pick" role="menu">' +
      (offersPlan ? choice('', 'Season plan', fortPlans.open === null) : '') +
      (fortPlans.drafts ?? []).map(draft => choice(String(draft.id), wordsOf(draft), fortPlans.open === draft.id)).join('') +
      choice('new', '+ New draft', false) + '</div>' : '') + '</span>';
}

// Whether anything is published for a season.
function fortSeasonHasPlan(season: number | null): boolean {
  return fortAssignments.some(one => one.season === season);
}

// Whether the season's own plan can be opened while planning: always for the season being played, published or not, so
// who holds each fort on the map is put in after the battles, without a draft (her, 26 Dec); any other season once
// something is published for it.
function fortSeasonPlanOffered(season: number | null): boolean {
  return fortSeasonHasPlan(season) || season === fortPlaceOf(playedFortBattleDay()).season;
}

// What can be done with the open draft, beside the drop-down.
function fortDraftActs(): string {
  const open = openFortDraft();
  if (!open) return '';
  const mine = open.createdBy === person?.userId;
  return '<div class="bt-draft-acts fp-draft-acts">' +
    (mine ? privateChoice(open.isShared, `data-fort-plan="share|${open.id}"`) : '') +
    `<button type="button" class="row-word" data-fort-plan="publish|${open.id}">Publish</button>` +
    (mine ? `<button type="button" class="row-word" data-fort-plan="delete|${open.id}">Delete</button>` : '') + '</div>';
}

// A new draft of the season being planned, named Draft 1, Draft 2... (draft-names.ts), opened at once.
function startNewFortDraft(): void {
  const season = fortPlans.season;
  if (season === null) return;
  const taken = (fortPlans.drafts ?? []).map(one => one.title);
  startFortDraft(season, nextDraftName(taken)).then(async id => {
    // Names typed while planning are not written yet: they stay on their drafts when the drafts are read again.
    const typedNames = new Map((fortPlans.drafts ?? []).filter(one => fortPlans.renamed.has(one.id)).map(one => [one.id, one.title] as const));
    fortPlans.drafts = await readFortDrafts();
    for (const draft of fortPlans.drafts) draft.title = typedNames.get(draft.id) ?? draft.title;
    fortPlans.open = id;
    draw();
  }).catch(fortPlansProblem);
}

// The site's own pop-up before publishing or deleting a draft.
function fortPlansAsk(): string {
  const asked = fortPlans.asking;
  if (!asked) return '';
  const title = fortPlans.drafts?.find(one => one.id === asked.id)?.title || 'this draft';
  const publishing = asked.action === 'publish';
  const current = fortPlaceOf(playedFortBattleDay()).season;
  const which = fortPlans.season === current ? 'the current season' : 'the next season';
  const question = publishing ? `Publish ${title} for ${which}?` : `Delete ${title}?`;
  return '<div class="leave-prompt"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">' +
    `<p class="leave-prompt-text">${escapeForPage(question)}</p><div class="leave-prompt-actions">` +
    '<button type="button" class="ghost-button" data-fort-ask="no">Cancel</button>' +
    `<button type="button" class="${publishing ? 'primary-button' : 'danger-button'}" data-fort-ask="yes">` +
    `${publishing ? 'Publish' : 'Delete'}</button></div></div></div>`;
}

function fortPlansProblem(problem: unknown): void {
  fortSaveProblem = problem instanceof Error ? problem.message : String(problem);
  draw();
}

// A tap on the plans bar or its pop-up. Returns true when it was handled here.
function fortPlansClick(target: HTMLElement): boolean {
  // The drafts' pick: its button opens and closes it; a choice is the season's own plan, a draft, or a new one; a
  // click anywhere else closes it.
  if (target.closest('[data-fort-draft-open]')) { view.fortDraftsOpen = !view.fortDraftsOpen; draw(); return true; }
  const draftChoice = target.closest<HTMLElement>('[data-fort-draft-choose]');
  if (draftChoice) {
    view.fortDraftsOpen = false;
    view.fortressOpenPlace = '';
    const value = draftChoice.dataset.fortDraftChoose ?? '';
    if (value === 'new') { startNewFortDraft(); return true; }
    fortPlans.open = value ? Number(value) : null;
    draw();
    return true;
  }
  if (view.fortDraftsOpen) { view.fortDraftsOpen = false; draw(); }
  const season = fortPlans.season;
  const answer = target.closest<HTMLElement>('[data-fort-ask]');
  if (answer && fortPlans.asking) {
    const asked = fortPlans.asking;
    fortPlans.asking = null;
    if (answer.dataset.fortAsk === 'yes' && asked.action === 'publish' && season !== null) {
      const draft = fortPlans.drafts?.find(one => one.id === asked.id);
      const places = draft ? resolvedPlaces(draft) : {};
      // Published, the draft becomes the season: no second copy is kept (her, 16 Dec). The season itself is edited
      // from then on.
      // A fort whose place stands for no alliance (an EX place left empty) cannot go into the season; then the draft is
      // kept, so nothing it holds is lost (16 Dec: Fort 3 and Fort 10 of phase 1 were dropped this way).
      const dropped = Object.entries(draft?.content ?? {}).filter(([, entry]) =>
        entry?.allianceId?.startsWith('@') && !places[entry.allianceId.slice(1)]).length;
      setFortDraftPlaces(asked.id, places).then(() => publishFortDraft(asked.id, season, 1))
        .then(() => dropped ? undefined : deleteFortDraft(asked.id)).then(async () => {
        if (!dropped) {
          fortPlans.drafts = (fortPlans.drafts ?? []).filter(one => one.id !== asked.id);
          fortPlans.snapshot?.delete(asked.id);
          if (fortPlans.open === asked.id) fortPlans.open = null;
        }
        fortAssignments = await loadFortAssignments().catch(() => fortAssignments);
        fortSaveProblem = '';
        draw();
      }).catch(fortPlansProblem);
    }
    if (answer.dataset.fortAsk === 'yes' && asked.action === 'delete') {
      fortPlans.drafts = (fortPlans.drafts ?? []).filter(one => one.id !== asked.id);
      fortPlans.snapshot?.delete(asked.id);
      if (fortPlans.open === asked.id) fortPlans.open = null;
      deleteFortDraft(asked.id).catch(fortPlansProblem);
    }
    draw();
    return true;
  }
  const viewed = target.closest<HTMLElement>('[data-fort-draft-view]');
  if (viewed) {
    const id = Number(viewed.dataset.fortDraftView);
    fortPlans.viewing = fortPlans.viewing === id ? null : id;
    draw();
    return true;
  }
  const look = target.closest<HTMLElement>('[data-fort-season-look]');
  if (look) { fortPlans.asBars = look.dataset.fortSeasonLook === 'bars'; draw(); return true; }
  const show = target.closest<HTMLElement>('[data-fort-places-show]');
  if (show) { fortPlans.showsPlaces = show.dataset.fortPlacesShow === 'places'; view.fortressOpenPlace = ''; draw(); return true; }
  const button = target.closest<HTMLElement>('[data-fort-plan]');
  if (!button) return false;
  const [action, first = ''] = (button.dataset.fortPlan as string).split('|');
  view.fortressOpenPlace = '';
  if (action === 'edit') {
    const current = fortPlaceOf(playedFortBattleDay()).season;
    const copy = new Map<number, { content: Record<string, FortDraftEntry>; places: Record<string, string> }>();
    for (const draft of fortPlans.drafts ?? []) copy.set(draft.id, JSON.parse(JSON.stringify({ content: draft.content, places: draft.places })));
    fortPlans.renamed.clear();
    Object.assign(fortPlans, { planning: true, season: fortPlans.season ?? current, snapshot: copy });
    // A draft being looked at opens for editing.
    if (fortPlans.viewing !== null) { fortPlans.open = fortPlans.viewing; fortPlans.viewing = null; }
    // No draft yet: Edit makes the first one (her, 12 Dec: "an edit button creates the first draft").
    if (!(fortPlans.drafts ?? []).length && !fortSeasonPlanOffered(fortPlans.season)) startNewFortDraft();
  }
  if (action === 'season') fortPlans.season = Number(first);
  if (action === 'open') fortPlans.open = fortPlans.open === Number(first) ? null : Number(first);
  // Save keeps every change (each was saved as it was made); Cancel puts every draft back as it was at Edit.
  if (action === 'save') {
    // The names typed while planning are written now.
    for (const [id, savedName] of fortPlans.renamed) {
      const draft = fortPlans.drafts?.find(one => one.id === id);
      if (draft && draft.title !== savedName) renameFortDraft(id, draft.title).catch(fortPlansProblem);
    }
    fortPlans.renamed.clear();
    Object.assign(fortPlans, { planning: false, open: null, snapshot: null, typedName: null });
  }
  if (action === 'cancel') {
    for (const draft of fortPlans.drafts ?? []) {
      const before = fortPlans.snapshot?.get(draft.id);
      if (!before) continue;
      for (const key of new Set([...Object.keys(before.content), ...Object.keys(draft.content)])) {
        if (JSON.stringify(before.content[key] ?? null) !== JSON.stringify(draft.content[key] ?? null)) {
          setFortDraftEntry(draft.id, key, before.content[key] ?? null).catch(fortPlansProblem);
        }
      }
      if (JSON.stringify(before.places) !== JSON.stringify(draft.places)) setFortDraftPlaces(draft.id, before.places).catch(fortPlansProblem);
      draft.content = before.content;
      draft.places = before.places;
    }
    // The names typed while planning were never written: each draft takes back the name it has.
    for (const [id, savedName] of fortPlans.renamed) {
      const draft = fortPlans.drafts?.find(one => one.id === id);
      if (draft) draft.title = savedName;
    }
    fortPlans.renamed.clear();
    Object.assign(fortPlans, { planning: false, open: null, snapshot: null, typedName: null });
  }
  if (action === 'new') startNewFortDraft();
  if (action === 'share') {
    const draft = fortPlans.drafts?.find(one => one.id === Number(first));
    if (draft) { draft.isShared = !draft.isShared; shareFortDraft(draft.id, draft.isShared).catch(fortPlansProblem); }
  }
  if (action === 'publish' || action === 'delete') fortPlans.asking = { action, id: Number(first) };
  draw();
  return true;
}

// A place's alliance picked in the places row: kept with the plan, the academies following their main place.
function fortPlaceChange(target: HTMLElement): void {
  if (target instanceof HTMLInputElement && target.dataset.fortDraftName !== undefined) {
    const draft = fortPlans.drafts?.find(one => one.id === Number(target.dataset.fortDraftName));
    const title = target.value.trim();
    fortPlans.typedName = null;
    // The new name shows at once and is written when Save is pressed.
    if (draft && title && title !== draft.title) {
      if (!fortPlans.renamed.has(draft.id)) fortPlans.renamed.set(draft.id, draft.title);
      draft.title = title;
    }
    draw();
    return;
  }
  if (!(target instanceof HTMLSelectElement) || !target.dataset.fortPlace) return;
  const open = openFortDraft();
  if (!open) return;
  open.places = { ...resolvedPlaces(open), [target.dataset.fortPlace]: target.value };
  open.places = resolvedPlaces(open);
  setFortDraftPlaces(open.id, open.places).catch(fortPlansProblem);
  draw();
}

// Editing on the Phase page (her, 26 Dec): a pick saves at once to the season, as Season's own plan does. The forts
// changed since Edit are kept as they were, so Cancel puts them back; the phases can be stepped through meanwhile.
const fortPhaseEdit = {
  isOpen: false,
  before: new Map<string, FortAssignment | null>(),
  buttons(): string {
    return this.isOpen
      ? `<button type="button" class="quiet-word cancel fort-phase-act start" data-fort-phase="cancel">${CANCEL_ICON}<span class="words">Cancel</span></button>` +
        `<button type="button" class="quiet-word confirm fort-phase-act end" data-fort-phase="save">${SAVE_ICON}<span class="words">Save</span></button>`
      : `<button type="button" class="edit-button fort-phase-act end" data-fort-phase="edit">${EDIT_ICON}<span><span class="words">Edit</span></span></button>`;
  },
  // A fort about to change, as it is now; only its first change since Edit counts.
  remember(placeText: string, held: FortAssignment | undefined): void {
    if (this.isOpen && !this.before.has(placeText)) this.before.set(placeText, held ?? null);
  },
  open(): void { this.isOpen = true; this.before.clear(); },
  close(): void { this.isOpen = false; this.before.clear(); view.fortressOpenPlace = ''; view.fortAddingAlliance = false; },
  // Every fort changed goes back to who held it at Edit.
  async cancel(): Promise<void> {
    const changed = Array.from(this.before);
    this.close();
    draw();
    if (!person || !changed.length) return;
    const userId = person.userId;
    try {
      await fortSaving;
      for (const [placeText, held] of changed) {
        const [season, phase, fort] = placeText.split('|');
        const place = { season: Number(season), phase: Number(phase), fort };
        if (held) {
          await saveFortAssignment(place, { allianceId: held.allianceId, creditedTo: held.creditedTo, battleAt: fortBattleAt(held) }, userId);
        } else {
          const now = fortAssignments.find(one => one.season === place.season && one.phase === place.phase && one.fort === fort);
          if (now) await deleteRow('fort_assignments', 'id', now.id);
        }
      }
      fortSaveProblem = '';
    } catch (problem) { fortSaveProblem = problem instanceof Error ? problem.message : String(problem); }
    fortAssignments = await loadFortAssignments().catch(() => fortAssignments);
    draw();
  },
  // A tap on Edit, Cancel or Save. Returns true when it was one of them.
  click(target: HTMLElement): boolean {
    const button = target.closest<HTMLElement>('[data-fort-phase]');
    if (!button) return false;
    if (button.dataset.fortPhase === 'cancel') { void this.cancel(); return true; }
    if (button.dataset.fortPhase === 'edit') this.open(); else this.close();
    draw();
    return true;
  }
};
// The fort picks still being saved, one after the other, so Cancel puts back only what has arrived.
let fortSaving: Promise<void> = Promise.resolve();

// A fort's battle time as the database keeps it, with its date, or null.
function fortBattleAt(held: FortAssignment | undefined): string | null {
  const battleDay = held ? fortBattleDayOf(held.season, held.phase) : null;
  return held?.battleTimeUtc && battleDay !== null ? textFromDay(battleDay) + 'T' + held.battleTimeUtc + ':00Z' : null;
}

// While a draft is being edited, a building's alliance or who its reward is for goes into the draft, not to what
// everyone sees. Returns true when it was taken here.
function fortDraftTakes(placeText: string, choice: string): boolean {
  const open = openFortDraft();
  if (!open || !fortPlans.planning) return false;
  const [, phase, fort] = placeText.split('|');
  const key = fort + '|' + phase;
  const held = open.content[key];
  const [field, value] = choice.split('|');
  let next: FortDraftEntry | null;
  if (field === 'credit') {
    if (!held) return true;
    // Giving a reward to the one it already goes to gives it back to the holder.
    next = { allianceId: held.allianceId, creditedTo: held.creditedTo === value ? '' : value };
  } else {
    // A new holder starts counting for its own default (her, 17 Dec 00:09: "Once I pick a different thing like EX1 or
    // EX2 ... the counts for should reset ... that shouldn't stick"); the same holder picked again keeps it.
    next = value ? { allianceId: value, creditedTo: held && held.allianceId === value ? held.creditedTo : '' } : null;
  }
  if (next) open.content[key] = next; else delete open.content[key];
  setFortDraftEntry(open.id, key, next).catch(fortPlansProblem);
  draw();
  return true;
}

function fortressInPlace(season: number, seasonStart: number): InPlaceEditing | null {
  return plansForts(person) && view.fortressEditing
    ? { season, seasonStart, alliances, style: view.fortressPickStyle,
        brush: view.fortressBrush, openPlace: view.fortressOpenPlace }
    : null;
}

// The season of the phase on screen, every phase at once. State managers plan it here.
function fortressSeasonMarkup(): string {
  if (Number.isNaN(firstFortBattleDay)) return '';
  const playedDay = playedFortBattleDay();
  const place = fortPlaceOf(view.fortressBattleDay ?? playedDay);
  const played = fortPlaceOf(playedDay);
  const assignments = fortAssignments.filter(one => one.season === place.season);
  // With no plan published for the season, only each fort's reward shows: no empty pills, no totals (Roxanne, 8 Dec).
  const showsAlliances = !seesAsGuest(person) && !limitedView() && assignments.length > 0;
  // Season and Rewards are one tab (Roxanne, 7 Dec): side by side on a computer, one under the other on a phone. The
  // totals are not shown to guests.
  const options = {
    seasonNumber: place.season, seasonStart: place.seasonStart, assignments,
    playedPhase: played.season === place.season ? played.phase : null,
    pencil: fortressPencil(), editing: fortressInPlace(place.season, place.seasonStart), showsAlliances,
    prepRanking: seasonPrepRankingMarkup(rowsOf('results'), rowsOf('result_details'), inAllianceOrder(alliancesStillHere(alliances)),
      place.seasonStart),
    // The season as lines, last when not planning (her, 16 Dec 23:57: "forts, strongholds, prep points, and then the
    // thing at the top"), coloured by the site's order of the main alliances.
    showsLines: showsAlliances,
    linesFirst: false
  };
  // On a computer, state managers, admins and R4s plan here: Edit in the title row, and while planning the season planned with its
  // drafts, the open draft on screen.
  // The arrows at the page's edges step a whole season, as Phase's step a phase (her, 16 Dec 23:12: "why am I missing
  // the arrows to move to the next season"); hidden while planning, where Current / Next picks the season.
  const seasonSteps = (inner: string) => fortPlans.planning ? inner
    : '<div class="fort-season-steps">' +
      `<div class="fort-phase-side left"><button type="button" class="step-arrow" data-fortress-step="-${FORT_PHASES}" aria-label="Season before">${ARROW_LEFT}</button></div>` +
      inner +
      `<div class="fort-phase-side right"><button type="button" class="step-arrow" data-fortress-step="${FORT_PHASES}" aria-label="Season after">${ARROW_RIGHT}</button></div></div>`;
  // On a phone the way back to the season being played floats at the screen's edge, as on Phase.
  const wayBack = place.season === played.season ? ''
    : wayBackTab(`Season ${played.season}`, 'data-fortress-season-now data-shown="phone"',
      place.season > played.season ? 'on-left' : 'on-right');
  if (!plansForts(person)) {
    return onComputer() ? seasonSteps(seasonPlanPage({ ...options, pencil: '' })) + fortProblemLine()
      : seasonTable({ ...options, pencil: '', wayBack }) + fortProblemLine() +
        (showsAlliances ? phoneSeasonPanels(assignments, place.seasonStart, options.prepRanking, false) : '');
  }
  {
    // While planning the alliances always show (the open draft's, or the season's plan to compare with).
    fortPlansLoad();
    const current = played.season;
    if (fortPlans.planning && fortPlans.season !== current && fortPlans.season !== current + 1) fortPlans.season = current;
    // Planning shows the season planned (its rewards, its plan); otherwise the season on screen.
    const shown = fortPlans.planning && fortPlans.season !== null ? fortPlans.season : place.season;
    const firstDay = shown === place.season ? null : fortBattleDayOf(shown, 1);
    const seasonStart = firstDay === null ? place.seasonStart : fortPlaceOf(firstDay).seasonStart;
    // With nothing published there is no plan to show, so planning opens on a draft when there is one.
    if (fortPlans.planning && fortPlans.open === null && !fortSeasonPlanOffered(shown) && fortPlans.drafts?.length) {
      fortPlans.open = fortPlans.drafts[0].id;
    }
    const open = fortPlans.planning ? openFortDraft() : null;
    // Not editing, a shared draft can be looked at in the season's place; Edit takes it back off.
    const viewedDraft = fortPlans.planning || fortSeasonHasPlan(shown) ? null
      : fortPlans.drafts?.find(one => one.id === fortPlans.viewing && one.isShared) ?? null;
    // The season's own plan has no places of its own: the site's order stands for them.
    const places = fortPlans.planning ? resolvedPlaces(open) : viewedDraft ? resolvedPlaces(viewedDraft, shown) : {};
    colourPlaces(places);
    const ours = inAllianceOrder(alliancesStillHere(alliances));
    const planned: SeasonTableOptions = {
      ...options, seasonNumber: shown, seasonStart, pencil: fortPlansBar(current, shown),
      // The SvS ranking of the season planned, not of the one on screen.
      // With a draft open, each rank's row also picks its academy and its extra (her, 17 Dec 00:19).
      prepRanking: seasonPrepRankingMarkup(rowsOf('results'), rowsOf('result_details'), inAllianceOrder(alliancesStillHere(alliances)),
        seasonStart, open ? {
          pill: (rank, main) => rankPill(rank, MAIN_PLACES[rank], main, view.fortressRankOpen === rank),
          more: rank => view.fortressRankOpen === rank
            ? rankMore(rank, [MAIN_PLACES[rank].toLowerCase(), EXTRA_PLACES[rank]], places, ours) : ''
        } : undefined),
      playedPhase: played.season === shown ? played.phase : null,
      showsAlliances: !seesAsGuest(person) && !limitedView() && (fortPlans.planning || Boolean(viewedDraft) || fortSeasonHasPlan(shown)),
      assignments: open ? draftAssignments(open, shown) : viewedDraft ? draftAssignments(viewedDraft, shown)
        : fortAssignments.filter(one => one.season === shown)
          .map(one => fortPlans.planning
            ? { ...one, allianceId: shownAs(one.allianceId, places), creditedTo: creditShownAs(one.creditedTo, places) } : one),
      // The dropdowns offer the places while the plan shows its places, our alliances otherwise.
      editing: open
        ? { season: shown, seasonStart, style: 'chips',
            // Seeing tags, the extras are still offered as EX1 to EX4 (an extra stands for whoever its place is set to).
            alliances: fortPlans.showsPlaces ? PLACE_ALLIANCES
              : [...alliances, ...PLACE_ALLIANCES.filter(one => one.id.startsWith('@EXTRA'))],
            brush: '', openPlace: view.fortressOpenPlace }
        // Planning with no draft open edits the published season itself, every phase (her, 16 Dec 22:40: "why can't I
        // edit phase 1"): a pick saves straight to the season.
        : fortPlans.planning && plansForts(person)
          ? { season: shown, seasonStart, style: 'chips', alliances, brush: '', openPlace: view.fortressOpenPlace,
              addAlliance: !isAdmin(person) ? undefined : view.fortAddingAlliance ? 'typing' as const : 'closed' as const }
          : null,
      places: '',
      // While planning, the lines of what is planned, first (her, 16 Dec 23:49).
      // The lines beside the table only while editing; otherwise the switch draws the table itself as lines.
      showsLines: fortPlans.planning,
      linesFirst: fortPlans.planning,
      asBars: !fortPlans.planning && fortPlans.asBars,
      rankingFirst: !fortPlans.planning,
      // Not editing, the alliances in the ranking's order in every panel (her, 17 Dec 03:09): the places by rank while a
      // draft is looked at, our alliances by their prep points otherwise.
      totalsOrder: open ? (places.order ?? '').split(',').filter(Boolean)
        : viewedDraft && fortPlans.showsPlaces ? MAIN_PLACES.map(name => '@' + name)
          : seasonPrepOrder(rowsOf('results'), rowsOf('result_details'), ours, seasonStart),
      ordersTotals: Boolean(open)
    };
    if (onComputer()) return seasonSteps(seasonPlanPage(planned)) + fortProblemLine() + fortPlansAsk();
    // On a phone the same planning, one part under the other (her, 17 Dec 00:37: "I need to be able to check that and
    // edit and load one of the drafts"): the plans' bar, the season, then the panels the computer shows beside it.
    return seasonTable({ ...planned, wayBack: fortPlans.planning ? '' : wayBack }) + fortProblemLine() +
      (planned.showsAlliances ? phoneSeasonPanels(planned.assignments, planned.seasonStart, planned.prepRanking ?? '', Boolean(planned.linesFirst),
        Boolean(planned.showsLines), Boolean(planned.rankingFirst),
        planned.totalsOrder ?? []) : '') +
      fortPlansAsk();
  }
}

// The tab lit for the page open: Fortress Rewards is part of the Season tab (Roxanne, 7 Dec), for a link or a saved
// page that still names it.
function shownTab(openPage: string, subPage: string): string {
  return openPage === 'fortress' && subPage === 'rewards' ? 'season' : subPage;
}

function fortressRewardsMarkup(): string {
  return fortressSeasonMarkup();
}

// How many transfer dates sit side by side at once.
const PREDICTION_DATES_SHOWN = 6;

// Which battle each transfer follows, worked out from the dates of the battles
// themselves rather than from a setting, because the pattern changes: for years
// every transfer came the day after an SvS battle, and they now alternate with
// Sunfire Castle every fortnight.
function followsOfDate(date: string): TransferFollows {
  return followsOf(dayFromText(date), svsBattleDays, sunfireDays);
}

function datesInFilter(): string[] {
  // With both battles on nothing is filtered out, so a transfer that follows
  // neither of them still shows.
  if (view.predictionShowsSvs && view.predictionShowsSunfire) return transferDates;
  return transferDates.filter(date => {
    const follows = followsOfDate(date);
    return follows === 'svs' ? view.predictionShowsSvs
      : follows === 'sunfire' ? view.predictionShowsSunfire : false;
  });
}

// Every date of the chosen kind is drawn. Six fit on the screen and the rest are
// reached by scrolling the strip sideways, so moving through them is one motion
// rather than paging.
function shownPredictionDates(): string[] {
  return datesInFilter();
}

// The current transfer: where the strip opens, and where the control in the page head brings it back to. A transfer
// stays current until its Monday swap, as on Invites; only then is the next one current (Roxanne, 10 Dec: "Until the
// transfer ends, this is the current transfer, not January").
function nextTransferDate(): string {
  const dates = datesInFilter();
  return currentTransferDate(dates, Date.now()) || dates[0] || '';
}

// Whose group the columns follow. Always our own state: on the full list it marks
// our group among the rest, and on My group it is the only one shown.
function watchedState(): number {
  return Number(STATE_NUMBER);
}

// Everything both the controls and the page need, worked out once.
function predictionsOptions(): PredictionsOptions | null {
  if (!transferDates.length) return null;
  const inFilter = datesInFilter();
  const shown = shownPredictionDates();
  const first = inFilter.indexOf(shown[0] ?? '');
  return {
    dates: shown.map(date => ({
      date,
      groups: transferGroups.filter(one => one.transferDate === date),
      follows: followsOfDate(date)
    })),
    scope: view.predictionScope,
    watchedState: watchedState(),
    ourState: Number(STATE_NUMBER),
    showsSvs: view.predictionShowsSvs,
    showsSunfire: view.predictionShowsSunfire,
    mergesGroups: view.predictionMergesGroups,
    nextDate: nextTransferDate(),
    hasEarlier: first > 0,
    hasLater: first + PREDICTION_DATES_SHOWN < inFilter.length
  };
}

function predictionsMarkup(): string {
  const options = predictionsOptions();
  return options ? predictionsPage(options) : '';
}

function predictionsControlsMarkup(): string {
  const options = predictionsOptions();
  return options ? predictionsControls(options) : '';
}

// The last SvS whose Matchmaking has started, by the date its results are kept under: Side by side keeps its opponent
// until the next Matchmaking (Roxanne, 10 Dec: "side by side will display the last state until the new matchmaking").
function lastSvsRun(): string | null {
  const now = nowMinute();
  const today = todayNumber();
  const nearby = runsBetween(today - 60, today + 14);
  const matchmaking = nearby.filter(one => one.eventTypeId === 'svs-matchmaking' && one.startMinute <= now)
    .sort((left, right) => right.startMinute - left.startMinute)[0];
  return matchmaking ? resultRunDate(matchmaking, nearby) : null;
}

// The SvS's results row and the opponent it names (set on the Matchmaking line, or in its Results).
function svsOpponentOf(runDate: string): { resultId: string; state: number | null } {
  const result = (rowsOf('results') ?? []).find(one => one.event_type_id === 'svs' && one.event_date === runDate);
  if (!result) return { resultId: '', state: null };
  const opponent = (rowsOf('result_opponents') ?? []).find(one => one.result_id === result.id && Number(one.slot) === 1);
  return { resultId: String(result.id), state: opponent?.opponent_state ? Number(opponent.opponent_state) : null };
}

// The states' boards, read when the tab opens and again when they are ten minutes old; a state not read yet by the
// database (an opponent just set) is asked for again after a minute.
const boardsByState = new Map<number, { value: unknown; readAt: number }>();
const boardsBeingRead = new Set<number>();
function boardsValueOf(state: number): unknown {
  let kept = boardsByState.get(state);
  if (!kept) {
    // What this device kept from the last visit shows at once; it counts as old, so it is read again now.
    const stored = keptRead<unknown>('boards:' + state);
    if (stored !== undefined) { kept = { value: stored, readAt: 0 }; boardsByState.set(state, kept); }
  }
  const wait = kept && Array.isArray(kept.value) && kept.value.length ? 10 * 60 * 1000 : 60 * 1000;
  if ((!kept || Date.now() - kept.readAt > wait) && !boardsBeingRead.has(state)) {
    boardsBeingRead.add(state);
    const before = kept;
    readStateBoards([state])
      .then(rows => { const value = rows[0]?.boards ?? []; boardsByState.set(state, { value, readAt: Date.now() }); keepRead('boards:' + state, value); })
      .catch(() => boardsByState.set(state, { value: before?.value ?? [], readAt: Date.now() }))
      .finally(() => { boardsBeingRead.delete(state); drawSoon(); });
  }
  return kept ? kept.value : null;
}

// Admin > Compare's one pair, the same for everyone, kept until someone types other states (Roxanne, 29 Nov: "we're gonna
// store it, but overwrite it when we type other states"): read when the page opens, every 15 seconds while the database
// reads it, otherwise every five minutes (someone else may have typed other states).
const COMPARISON_LOOKED_AGAIN_AFTER = 15 * 1000;
let comparison: { row: Record<string, unknown> | null; readAt: number } | null = null;
let comparisonBeingRead = false;
let comparisonLook = 0;
function comparisonNow(): Record<string, unknown> | null {
  const beingRead = stillUpdating(comparison?.row?.refresh_asked_at);
  const wait = beingRead ? COMPARISON_LOOKED_AGAIN_AFTER : 5 * 60 * 1000;
  if ((!comparison || Date.now() - comparison.readAt >= wait) && !comparisonBeingRead) {
    comparisonBeingRead = true;
    readComparison()
      .then(row => { comparison = { row, readAt: Date.now() }; })
      .catch(() => { comparison = { row: comparison?.row ?? null, readAt: Date.now() }; })
      .finally(() => { comparisonBeingRead = false; draw(); });
  }
  // While the database reads the pair the page looks again by itself, every 15 seconds, until the boards are in or the
  // wait is over: nothing else draws this page, so without it "Updating" stayed until the next tap (her, 27 Dec 23:30:
  // "it's stuck on updating for no good reason").
  if (beingRead && !comparisonLook) comparisonLook = window.setTimeout(lookAtComparisonAgain, COMPARISON_LOOKED_AGAIN_AFTER);
  return comparison?.row ?? null;
}

// Only while Compare is the page shown; a state being typed is not drawn over, the look waits for it.
function lookAtComparisonAgain(): void {
  comparisonLook = 0;
  if (!document.querySelector('[data-compare-state]')) return;
  if (document.activeElement?.matches('[data-compare-state]')) {
    comparisonLook = window.setTimeout(lookAtComparisonAgain, COMPARISON_LOOKED_AGAIN_AFTER);
    return;
  }
  draw();
}

// A pair asked for (other states, or the same again to refresh): shown as being read at once, then read back.
function askForComparison(first: number | null, second: number | null): void {
  const row: Record<string, unknown> = { ...(comparison?.row ?? {}), left_state: first, right_state: second,
    refresh_asked_at: new Date().toISOString() };
  if (comparison?.row?.left_state !== first) row.left_boards = null;
  if (comparison?.row?.right_state !== second) row.right_boards = null;
  row.missing = [];
  comparison = { row, readAt: Date.now() };
  void askComparison(first, second).catch(() => undefined).finally(() => {
    comparison = { row: comparison?.row ?? null, readAt: Date.now() - 4 * 60 * 1000 };
    draw();
  });
}

// Our alliances' logos where the game's badge would go.
function allianceLogoOf(tag: string): string {
  const alliance = alliancesStillHere(alliances).find(one => one.tag === tag);
  return alliance?.logoFile ? imageUrl('alliances/' + alliance.logoFile.replace(/\.png$/, '')) : '';
}

// State > Leaderboards shows our boards alone; SvS > Side by side shows the opponent's beside them; Admin > Compare shows
// the pair typed in last, by anyone (one state alone until a second is typed).
type BoardsMode = 'state' | 'svs' | 'compare';

// State > Results > an SvS's preparation (svs-prep-page.ts). The dates that have points are asked for once; the points
// of the open one are read again every two minutes while its preparation runs, as often as the database reads the game.
const PREP_OPENER = 'svs:';
const PREP_READ_AGAIN = 2 * 60_000;
let prepDates: string[] | null = null;
let prepDatesAsked = false;
const prepViews = new Map<string, { standings: PrepStandings | null; view: PrepView | null; readAt: number }>();
const prepViewsBeingRead = new Set<string>();

function openPrepDate(): string {
  return view.openPage === 'state' && openSubPageId() === 'results' && view.resultHistory.startsWith(PREP_OPENER)
    ? view.resultHistory.slice(PREP_OPENER.length) : '';
}

function prepDatesNow(): string[] {
  if (!prepDatesAsked && person) {
    prepDatesAsked = true;
    readPrepDates().then(dates => { prepDates = dates; drawSoon(); }).catch(() => { prepDatesAsked = false; });
  }
  return prepDates ?? [];
}

function readPrepPoints(date: string): void {
  if (prepViewsBeingRead.has(date)) return;
  prepViewsBeingRead.add(date);
  readPrepView(date).then(read => {
    prepViews.set(date, { view: read, readAt: Date.now(), standings: null });
    if (read?.live) window.setTimeout(() => { if (openPrepDate() === date) readPrepPoints(date); }, PREP_READ_AGAIN);
  }).catch(() => {
    window.setTimeout(() => { if (openPrepDate() === date) readPrepPoints(date); }, PREP_READ_AGAIN);
  }).finally(() => { prepViewsBeingRead.delete(date); drawSoon(true); });
}

function prepPointsMarkup(date: string): string {
  const kept = prepViews.get(date);
  if (!kept || (kept.view?.live && Date.now() - kept.readAt > PREP_READ_AGAIN)) readPrepPoints(date);
  const here = alliancesStillHere(alliances);
  if (kept?.view && !kept.standings) {
    kept.standings = new PrepStandings(kept.view, here.map(one => ({ tag: one.tag, logo: allianceLogoOf(one.tag),
      mainTag: one.mainAllianceId ? here.find(main => main.id === one.mainAllianceId)?.tag ?? null : null })));
  }
  const choiceOf = (name: string) => workChoices.get('prep-page-' + name) ?? '';
  const accounts = person ? allMyAccounts() : [];
  const active = person ? myAccountRow() : null;
  const main = accounts.find(one => one.kind === 'main') ?? active;
  const faceOf = (row: Row) => ({ name: accountNameOf(row), picture: barAccountOf(row).avatar ?? null });
  const scope = choiceOf('scope'), list = choiceOf('list');
  const battleDay = dayFromText(date);
  const prep = runsBetween(battleDay - 7, battleDay).find(one => one.eventTypeId === 'svs-prep' && one.startDay < battleDay);
  const mineIs = here.find(one => one.id === view.myAllianceId);
  return new SvsPrepPage({
    standings: kept?.standings ?? null, dateText: prep ? spanDaysText(prep.startMinute, prep.endMinute) : shortDayText(battleDay),
    dayName: day => dayNameOf('svs-prep', day) || '',
    choices: { day: Number(choiceOf('day')) || 0, alliancesDay: Number(choiceOf('alliances-day')) || 0,
      list: list === 'alliances' || list === 'battle' ? list : 'players',
      scope: scope === 'state' || scope === 'alliance' ? scope : 'all', withFarms: choiceOf('farms') === 'on',
      withAcademy: choiceOf('academy') === 'on', showsAll: choiceOf('all') === 'on' },
    mine: main ? { id: String(main.in_game_id ?? ''), ...faceOf(main), farms: accounts.filter(one => one.kind === 'farm').map(faceOf) } : null,
    myTag: mineIs?.tag ?? '', myColour: mineIs?.baseColor ?? '', run: svsRunOn(workContext(), date)
  }).markup();
}

function leaderboardsMarkup(mode: BoardsMode): string {
  const home = Number(STATE_NUMBER);
  if (mode === 'compare') {
    const pair = comparisonNow();
    const left = pair?.left_state ? Number(pair.left_state) : null;
    const right = pair?.right_state ? Number(pair.right_state) : null;
    const asked = stillUpdating(pair?.refresh_asked_at);
    // A state's boards: null while they are being read, empty when the game had none.
    const boardsOf = (value: unknown, state: number) => Array.isArray(value) && value.length
      ? boardsFrom(value, state === home ? allianceLogoOf : () => '') : asked ? null : [];
    const first = left ?? right;
    const second = left !== null ? right : null;
    return leaderboardsPage({
      ourState: first ?? 0, sideBySide: second !== null, opponentState: second,
      ours: first === null ? [] : boardsOf(left !== null ? pair?.left_boards : pair?.right_boards, first),
      theirs: second === null ? null : boardsOf(pair?.right_boards, second),
      order: boardFilter().order, hidden: boardFilter().hidden, count: boardFilter().count, sheetOpen: view.filtersOpen,
      compare: { left, right, readAt: pair?.read_at ? String(pair.read_at) : null, asked, loaded: comparison !== null },
      missing: Array.isArray(pair?.missing) ? (pair?.missing as number[]) : []
    });
  }
  const runDate = mode === 'svs' ? lastSvsRun() : null;
  const opponentState = runDate ? svsOpponentOf(runDate).state : null;
  const oursValue = boardsValueOf(home);
  const ours: Board[] | null = oursValue === null ? null : boardsFrom(oursValue, allianceLogoOf);
  const theirsValue = opponentState ? boardsValueOf(opponentState) : null;
  const theirs: Board[] | null = theirsValue === null ? null : boardsFrom(theirsValue, () => '');
  return leaderboardsPage({
    ourState: home, sideBySide: mode === 'svs', opponentState, ours, theirs, order: boardFilter().order,
    hidden: boardFilter().hidden, count: boardFilter().count, sheetOpen: view.filtersOpen
  });
}

// The open page of the open section: the one picked, else the first the section shows now.
// The bug reports the person may read (their own; for admins everyone's) and the threads under them.
function bugData(): BugData {
  return person ? { reports: (rowsOf('bug_reports') ?? []) as unknown as BugReportRow[], messages: (rowsOf('bug_report_messages') ?? []) as unknown as BugMessageRow[], admin: isAdmin(person) }
    : { reports: [], messages: [], admin: false };
}
// The page open now, in words, as a bug report names it: "State of Power › Preparation".
function openPageWords(): string {
  const page = pageById(view.openPage), sub = openSubPageId();
  const subLabel = page?.pages.find(one => one.id === sub)?.label ?? sub;
  return [page ? (page.id === 'event' ? currentEventLabel() || page.label : page.label) : view.openPage, subLabel].filter(Boolean).join(' › ');
}
function openSubPageId(): string {
  if (view.openSubPage && !isHiddenSubPage(view.openSubPage)) return view.openSubPage;
  const page = pageById(view.openPage);
  return page ? shownSubPages(page, currentEventTypeId(), isAdmin(person), seesAsGuest(person), limitedView())[0]?.id ?? '' : '';
}

// The open leaderboards page's own filter.
function boardFilter(): { order: string[]; hidden: Set<string>; count: number } {
  return view.openPage === 'event' ? view.boardFilters.svs : view.openPage === 'admin' ? view.boardFilters.compare
    : view.boardFilters.state;
}

function isOnLeaderboards(): boolean {
  const subPage = openSubPageId();
  return (view.openPage === 'state' && subPage === 'leaderboards') || (view.openPage === 'event' && subPage === 'side-by-side') ||
    (view.openPage === 'admin' && subPage === 'compare');
}

// A board dropped in the list: its part's new order, the other part as it was.
function dropLeaderboard(part: string[]): void {
  const value = boardsByState.get(Number(STATE_NUMBER))?.value ?? comparison?.row?.left_boards ?? comparison?.row?.right_boards;
  if (!value) return;
  const { main, stages } = orderedBoardKeys(boardsFrom(value, () => ''), boardFilter().order);
  boardFilter().order = LABYRINTH_STAGES.includes(part[0]) ? main.concat(part) : part.concat(stages);
}

// The boards' order as it stands, every board in it: the list moves a board up or down inside its own part.
function moveLeaderboard(key: string, direction: string): void {
  const value = boardsByState.get(Number(STATE_NUMBER))?.value ?? comparison?.row?.left_boards ?? comparison?.row?.right_boards;
  if (!value) return;
  const { main, stages } = orderedBoardKeys(boardsFrom(value, () => ''), boardFilter().order);
  const part = LABYRINTH_STAGES.includes(key) ? stages : main;
  const index = part.indexOf(key);
  const other = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || other < 0 || other >= part.length) return;
  [part[index], part[other]] = [part[other], part[index]];
  boardFilter().order = main.concat(stages);
}

// Every transfer date known: the published groups' and the transfers kept.
// 1458 transfers after the battle the Transfers setting names (SvS unless set to Sunfire);
// a transfer kept on the site counts whatever it followed.
function allTransferDates(): string[] {
  const ours = transferDates.filter(date => followsOfDate(date) === transferFollows);
  return Array.from(new Set([...ours, ...transfers.map(one => one.date)])).sort();
}

// 1458's group on a date, read once per date and drawn again when it arrives.
function ourGroupOf(date: string): string | null {
  if (ourGroupByDate.has(date)) return ourGroupByDate.get(date) ?? null;
  if (!groupDatesBeingRead.has(date)) {
    groupDatesBeingRead.add(date);
    void loadTransferGroups([date]).then(groups => {
      const ours = groupOfState(bigGroupsOf(groups), Number(STATE_NUMBER));
      ourGroupByDate.set(date, ours ? `${ours.fromState}–${ours.toState}` : null);
      draw();
    }).catch(() => ourGroupByDate.set(date, null));
  }
  return null;
}

// The profile of a player on the lists, as the profile page draws it: what the game says
// of them when the site can read it, otherwise the list's own copy.
const invitedGameAsked = new Set<string>();
// A player's profile as Invites shows it, opened from any page by tapping their picture or name (profileOpener).
let shownProfile: ProfilePlayer | null = null;

function shownProfileMarkup(): string {
  if (!shownProfile) return '';
  const player = { ...shownProfile, skills: {} } as unknown as Invite;
  return '<div class="inv"><div class="leave-prompt sheet-wrap record-profile" data-profile-close><div class="sheet profile-sheet">' +
    `<section class="glass prof-card" style="--pc: var(--section)">${inviteProfileMarkup(player, onComputer())}</section></div></div></div>`;
}

// The alliance panel under Edit: whose it is, on the main alliances or all of them, and whether a tap is being saved.
let settingAlliance: { id: string; open: 'main' | 'all'; saving: boolean } | null = null;
const keptAlliancesAsked = new Set<string>();
const keptBirthdays = new Map<string, string | null>();

// Whether the person sets players' alliances: R4s and admins, as the invite list.
function setsAlliances(): boolean {
  return !!person && (isAdmin(person) || person.roles.some(one => one.role === 'alliance_manager'));
}

// The alliance the site keeps a player of the state in, where the game shows them now when that is another one, and the
// panel to set it.
function allianceOnProfile(id: string, game: GameRead | null): Pick<ProfileOptions, 'countedIn' | 'nowIn' | 'setting'> {
  const home = Number(STATE_NUMBER), here = !!game && game.state === home;
  const kept = countedInOf(id), counted = here && kept?.state === home && kept.tag ? kept : null;
  const row = playerAlliances.get(id);
  // A short hop never shows, only one of 2 hours (moveOf), and always one an R4 set.
  const away = !!counted && !!game && (game.allianceTag ?? null) !== counted.tag &&
    (!!row?.set_by || (!!row?.moving_since && Date.now() - Date.parse(String(row.moving_since)) >= MOVE_SHOWN_AFTER));
  const setting = here && row && setsAlliances() ? { playerId: id, alliances: inAllianceOrder(alliancesStillHere(alliances)),
    current: counted?.tag ?? game?.allianceTag ?? null, open: settingAlliance?.id === id ? settingAlliance.open : 'closed' as const,
    saving: settingAlliance?.id === id && settingAlliance.saving } : null;
  return { countedIn: counted, nowIn: away ? game?.allianceTag ?? '' : null, setting };
}

function inviteProfileMarkup(invite: Invite, wide = false): string {
  const id = invite.playerId;
  if (person && !keptAlliancesAsked.has(id)) {
    keptAlliancesAsked.add(id);
    void Promise.all([readPlayerAlliances([id]).catch(() => [] as Row[]), readKeptBirthday(id).catch(() => null)]).then(([rows, birthday]) => {
      for (const row of rows) playerAlliances.set(id, row);
      keptBirthdays.set(id, birthday);
      draw();
    });
  }
  if (person && !gameReads.has(id) && !invitedGameAsked.has(id)) {
    invitedGameAsked.add(id);
    void readGamePlayers([id]).then(rows => {
      const read = gameReadOf(rows[0]);
      if (read) { gameReads.set(id, read); draw(); }
    }).catch(() => undefined);
    // Their places on their own state's boards, for the full profile (Roxanne, 26 Nov).
    void readStateRanks([id]).then(rows => {
      for (const [chief, boards] of stateBoardsOf(rows)) stateBoards.set(chief, boards);
      draw();
    }).catch(() => undefined);
  }
  const game: GameRead = gameReads.get(id) ?? { ...emptyGameRead(), name: invite.name, avatar: invite.avatar, power: invite.power, state: invite.state, troops: invite.troops };
  // The same person's other characters, main first, then alts, then farms; their game data read when missing.
  const accounts = rowsOf('game_accounts') ?? [];
  const ownerId = accounts.find(one => String(one.in_game_id) === id)?.owner_id;
  const order: Record<string, number> = { main: 0, alt: 1, farm: 2 };
  const sameOwner = ownerId ? accounts.filter(one => one.owner_id === ownerId && String(one.in_game_id) !== id)
    .sort((a, b) => (order[String(a.kind)] ?? 3) - (order[String(b.kind)] ?? 3)) : [];
  const missing = sameOwner.map(one => String(one.in_game_id)).filter(other => !gameReads.has(other) && !invitedGameAsked.has(other));
  if (person && missing.length) {
    for (const other of missing) invitedGameAsked.add(other);
    void readGamePlayers(missing).then(rows => {
      for (const row of rows) { const read = gameReadOf(row); if (read) gameReads.set(String(row.player_id), read); }
      draw();
    }).catch(() => undefined);
  }
  const linked = sameOwner.map(one => {
    const otherId = String(one.in_game_id);
    const read = gameReads.get(otherId);
    return { kind: String(one.kind), player: { playerId: otherId, name: read?.name ?? '', avatar: read?.avatar ?? null,
      power: read?.power ?? null, state: read?.state ?? null, troops: read?.troops ?? {} } };
  });
  // The player's own details (time zone, birthday, languages, preferred times), shown where the whole profile fits (Roxanne,
  // 29 Dec 22:16: "also display the player info like birthday and all of that"); a birthday they did not set themselves
  // comes from the kept ones.
  const linkedRow = accounts.find(one => String(one.in_game_id) === id);
  const account = { ...(linkedRow ?? {}), in_game_id: id, birthday: linkedRow?.birthday ?? keptBirthdays.get(id) ?? null };
  const profile = playerProfile({
    account, game, ...allianceOnProfile(id, game), move: null, wide, stateBoards: stateBoards.get(id) ?? {},
    alliances: alliancesStillHere(alliances), homeState: Number(STATE_NUMBER), now: Date.now(), others: [], linked, card: true,
    kindsEditing: null, ownAccount: false, foundryEditing: null, foundryDue: false, labyrinthOpen, arenaOpen, closedParts: Array.from(closedProfileParts), personEditing: null,
    skills: invite.skills, skillDraft: {}, editingTroops: false, pickedTroop: null, troopsChanged: false, skillsDue: false
  });
  // Inside .in-card none of the Invites lists' own styles reach the profile (invites.css leaves it out).
  return wide ? `<div class="in-card holds-profile">${profile.replace('<div class="pp"', '<div class="pp wide"')}</div>`
    : profile.replace('<div class="pp"', '<div class="pp in-card"');
}

// The pictures of the players on saved results (MVPs, members), read from the game once per ID and handed to the cards.
// Only the picture is read (readGamePictures), not each player's whole read.
const resultPicturesAsked = new Set<string>();
const resultPictures = new Map<string, string>();
function fillResultPictures(): void {
  // The state's rosters give matched players their name and tag of now (her, 15 Dec 04:00).
  statePlayers();
  const ids = new Set<string>();
  for (const row of rowsOf('result_details') ?? []) {
    const key = String(row.detail_key), value = row.detail_value;
    if (key.endsWith('_id') && /^\d+$/.test(String(value ?? ''))) ids.add(String(value));
    if (key === 'members') {
      let members: unknown = value;
      if (typeof value === 'string') { try { members = JSON.parse(value); } catch { members = []; } }
      if (Array.isArray(members)) for (const one of members) if (/^\d+$/.test(String(one?.id ?? ''))) ids.add(String(one.id));
    }
  }
  const missing = Array.from(ids).filter(id => !gameReads.has(id) && !resultPicturesAsked.has(id));
  const hand = () => {
    const pictures = new Map(resultPictures);
    for (const [id, read] of Array.from(gameReads.entries())) if (read.avatar) pictures.set(id, String(read.avatar));
    usePlayerPictures(pictures);
  };
  hand();
  if (!person || !missing.length) return;
  for (const id of missing) resultPicturesAsked.add(id);
  // Read in parts, then drawn once, so the cards do not jump each time a part arrives.
  const parts: Promise<Row[]>[] = [];
  for (let start = 0; start < missing.length; start += 200)
    parts.push(readGamePictures(missing.slice(start, start + 200)).catch(() => [] as Row[]));
  void Promise.all(parts).then(results => {
    let found = false;
    for (const row of results.flat()) {
      if (typeof row.avatar === 'string' && row.avatar) { resultPictures.set(String(row.player_id), row.avatar); found = true; }
    }
    hand();
    if (found) draw();
  });
}

// The state's players from its alliances' rosters, to find the transfer manager by name.
// The rosters are read the first time they are needed.
function statePlayers(): FoundPlayer[] | null {
  if (!rostersRead) {
    if (person && !rostersAsked) {
      rostersAsked = true;
      void readGameRosters().then(rosters => { rosterEntries = rosterEntriesOf(rosters); rostersRead = true; statePlayers(); draw(); })
        .catch(() => { rostersAsked = false; });
    }
    return null;
  }
  const found = Array.from(rosterEntries.entries()).filter(([, entry]) => entry.state === Number(STATE_NUMBER))
    .map(([id, entry]) => ({ id, name: String(entry.member.nick_name ?? ''), avatar: entry.member.avatar_url ?? null, alliance: entry.tag }))
    .filter(one => one.name);
  setCurrentPlayers(found);
  return found;
}
let rostersAsked = false;

// Where a player is picked by name (the transfer manager, the president), the players come
// from the rosters and an in-game ID from the game.
const playerSources: PlayerSources = {
  statePlayers,
  lookUp: async id => {
    const found = await lookUpGameAccount(id);
    return found ? { id, name: found.name, avatar: found.avatar, alliance: found.alliance } : null;
  },
  tagPill: tag => allianceTagPill(tag, alliancesStillHere(alliances)),
  // An invite's contact may also be a player already on the transfer lists, or one of the state's alliances.
  listedPlayers: () => Array.from(new Map(invites.map(one =>
    [one.playerId, { id: one.playerId, name: one.name || one.playerId, avatar: one.avatar, alliance: null }])).values()),
  stateAlliances: () => {
    const known = alliancesStillHere(alliances).map(one => ({ tag: one.tag, name: one.name }));
    const tags = new Set(known.map(one => one.tag));
    for (const player of statePlayers() ?? []) {
      if (player.alliance && !tags.has(player.alliance)) { tags.add(player.alliance); known.push({ tag: player.alliance, name: '' }); }
    }
    return known;
  }
};

// The SvS (or Sunfire, as the Transfers setting says) that comes before a transfer, as
// recorded: its Preparation and Battle results and its president.
function battleBeforeTransfer(date: string): Map<string, string> | null {
  const results = rowsOf('results');
  const details = rowsOf('result_details');
  if (!results || !details) return null;
  const battleDay = battleDayBefore(date);
  if (!battleDay) return null;
  const before = results.find(one => one.event_type_id === transferFollows && !one.alliance_id && String(one.event_date) === battleDay);
  if (!before) return null;
  return new Map(details.filter(one => one.result_id === before.id).map(one => [String(one.detail_key), String(one.detail_value ?? '')]));
}

// The president in office before a battle: the newest SvS or Sunfire Castle before it with
// a president recorded.
function formerPresident(date: string): { id: string; name: string; avatar: string; alliance: string } | null {
  const details = tableRows.get('result_details') ?? [];
  const before = (tableRows.get('results') ?? [])
    .filter(one => (one.event_type_id === 'svs' || one.event_type_id === 'sunfire') && !one.alliance_id && one.president_name && String(one.event_date) < date)
    .sort((left, right) => String(right.event_date).localeCompare(String(left.event_date)))[0];
  if (!before) return null;
  const detail = (key: string) => String(details.find(one => one.result_id === before.id && one.detail_key === key)?.detail_value ?? '');
  const alliance = before.president_alliance_id ? alliances.find(one => one.id === before.president_alliance_id)?.tag ?? '' : detail('president_tag');
  const id = detail('president_id');
  return { id, name: currentName(id, String(before.president_name)), avatar: currentAvatar(id, detail('president_avatar')) ?? '', alliance };
}

// Every president known, oldest first: the SvS and Sunfire Castle results kept on the site,
// and before them the history collected before the site (seed/).
function presidentsKnown(): { date: string; eventTypeId: string; name: string; tag: string; id: string; avatar: string; preparation: string; battle: string }[] {
  const results = rowsOf('results') ?? [];
  const details = rowsOf('result_details') ?? [];
  const detail = (row: Row, key: string) => String(details.find(one => one.result_id === row.id && one.detail_key === key)?.detail_value ?? '');
  const kept = results.filter(one => (one.event_type_id === 'svs' || one.event_type_id === 'sunfire') && !one.alliance_id).map(row => ({
    date: String(row.event_date), eventTypeId: String(row.event_type_id), name: currentName(detail(row, 'president_id'), String(row.president_name ?? '')),
    tag: row.president_alliance_id ? alliances.find(one => one.id === row.president_alliance_id)?.tag ?? '' : detail(row, 'president_tag'),
    id: detail(row, 'president_id'), avatar: currentAvatar(detail(row, 'president_id'), detail(row, 'president_avatar')) ?? '',
    preparation: detail(row, 'preparation'), battle: detail(row, 'castle_battle')
  }));
  const keptKeys = new Set(kept.map(one => one.eventTypeId + one.date));
  const seeded = ([['svs', svsSeed], ['sunfire', sunfireSeed]] as [string, Record<string, unknown>[]][]).flatMap(([eventTypeId, list]) =>
    list.filter(one => !keptKeys.has(eventTypeId + String(one.date))).map(one => ({
      date: String(one.date), eventTypeId, name: String(one.presidentName ?? ''), tag: String(one.presidentTag ?? ''), id: '', avatar: '',
      preparation: String(one.preparation ?? ''), battle: String(one.castleBattle ?? '')
    })));
  return [...kept, ...seeded].sort((left, right) => left.date.localeCompare(right.date));
}

// The president in office for a transfer, by the transfer manager's rule (Roxanne, 26 Nov):
// the president of the battle right before it, or, when we won its Preparation and lost
// its Battle, the president before that.
function presidentAtTransfer(date: string): FoundPlayer | null {
  const battleDay = battleDayBefore(date);
  if (!battleDay) return null;
  const known = presidentsKnown();
  const battle = known.find(one => one.eventTypeId === transferFollows && one.date === battleDay);
  if (!battle) return null;
  const holder = battle.preparation === 'win' && battle.battle === 'loss'
    ? known.filter(one => one.date < battleDay && one.name).pop()
    : battle;
  return holder?.name ? { id: holder.id, name: holder.name, avatar: holder.avatar || null, alliance: holder.tag || null } : null;
}

// The day of the battle right before a transfer (an SvS is kept under its battle day).
function battleDayBefore(date: string): string | null {
  const transferDay = dayFromText(date);
  const battleDay = Array.from(transferFollows === 'sunfire' ? sunfireDays : svsBattleDays)
    .filter(day => day < transferDay).sort((left, right) => right - left)[0];
  return battleDay === undefined ? null : textFromDay(battleDay);
}

// The transfer manager is the president of the SvS before the transfer; it is changed on
// the Invites card only when we won its Preparation and lost its Battle (Roxanne, 26 Nov).
function managerChangeable(date: string): boolean {
  const battle = battleBeforeTransfer(date);
  return !!battle && battle.get('preparation') === 'win' && battle.get('castle_battle') === 'loss';
}

function invitesContext(): InvitesContext {
  // The state's players by their ID, with the alliance each is in: a listed player found here has transferred.
  const here = new Map((statePlayers() ?? []).filter(one => !one.isAlliance).map(one => [one.id, one.alliance ?? '']));
  const roles = person ? person.roles : [];
  const leads = !!person && (isAdmin(person) || roles.some(one => one.role === 'alliance_manager'));
  const myIds = new Set(myGameAccounts().map(one => String(one.in_game_id ?? '')));
  return {
    arrivedAt: invite => here.get(invite.playerId) ?? (invite.state === Number(STATE_NUMBER) ? '' : null),
    joinedTagOf: playerId => here.get(playerId) ?? '',
    now: Date.now(),
    dates: allTransferDates(),
    transfers, invites,
    alliances: alliancesStillHere(alliances),
    groupOf: ourGroupOf,
    generationOf: date => generationOnDay(dayFromText(date)),
    signedIn: !!person,
    isAdmin: !!person && isAdmin(person),
    mayChangeLists: leads,
    managesTransfer: transfer => !!person && (isAdmin(person) || (!!transfer?.managerId && myIds.has(transfer.managerId))),
    profileOf: inviteProfileMarkup,
    lookUp: async id => {
      const found = await lookUpGameAccount(id);
      return found;
    },
    managerChangeable,
    presidentAtTransfer,
    redraw: () => draw(),
    reload: reloadTransfers
  };
}

// The working pages: what is not designed yet, shown as tables of what we have.
const tableRows = new Map<string, Row[]>();
const tablesBeingRead = new Set<string>();
// The choices made above the working pages' tables, such as how a list is sorted.
const workChoices = new Map<string, string>();

// A table's rows, read the first time a page asks; null until they arrive.
// A table is read once per visit; until then the page shows what this device kept from the last read (kept-reads.ts).
const freshTables = new Set<string>();
function rowsOf(table: string): Row[] | null {
  const rows = tableRows.get(table);
  if (rows && freshTables.has(table)) return rows;
  if (!tablesBeingRead.has(table)) {
    tablesBeingRead.add(table);
    loadRows(table)
      .then(loaded => { tableRows.set(table, loaded); keepRead('table:' + table, loaded); })
      .catch(() => { if (!tableRows.has(table)) tableRows.set(table, []); })
      .finally(() => { tablesBeingRead.delete(table); freshTables.add(table); drawSoon(true); });
  }
  if (rows) return rows;
  const kept = keptRead<Row[]>('table:' + table);
  if (kept) tableRows.set(table, kept);
  return kept ?? null;
}

async function rereadTables(...tables: string[]): Promise<void> {
  await Promise.all(tables.map(async table => {
    tableRows.set(table, await loadRows(table).catch(() => tableRows.get(table) ?? []));
    freshTables.add(table);
    keepRead('table:' + table, tableRows.get(table));
  }));
  // The fortress pages keep their own copies of the forts, the leads and the plan.
  if (tables.includes('fort_assignments')) fortAssignments = await loadFortAssignments().catch(() => fortAssignments);
  if (tables.includes('rally_leads')) rallyLeads = await loadRallyLeads().catch(() => rallyLeads);
  if (tables.some(table => ['rally_leads', 'buff_allocations', 'fort_assignments'].includes(table))) {
    buffAllocations = await loadBuffAllocations(fortAssignments.map(one => one.id)).catch(() => buffAllocations);
  }
}

function workContext(): WorkContext {
  const run = currentEventRun();
  return {
    rowsOf, alliances: alliancesStillHere(alliances), myAllianceId: view.myAllianceId,
    userId: person?.userId ?? null,
    activeAccount: person ? myAccountRow() : null,
    run: run ? { eventTypeId: run.eventTypeId, date: textFromDay(run.startDay) } : null,
    editing: view.editing,
    choiceOf: name => workChoices.get(name) ?? '',
    isAdmin: isAdmin(person), isOwner: isOwner(person), managesState: managesState(person), managesBattles: managesBattles(person),
    leads: allianceId => leadsAlliance(person, allianceId),
    belongsTo: allianceId => Boolean(person) && myGameAccounts().some(one => allianceIdOfAccount(one) === allianceId),
    mayReadBlacklist: isAdmin(person) || Boolean(person?.roles.some(one => one.role === 'alliance_manager')),
    troopsOf: troopsOfAccount,
    gameOf: gameOfAccount,
    membersOf: rosterMembersOf
  };
}

// What the game says of any account, for the working pages: name, picture, power,
// alliance and troops. An ID not read yet is read once, together with the others asked
// for at the same time, and the page is drawn again when they arrive.
const gameAskedFor = new Set<string>();
let gameToRead: string[] = [];
function gameOfAccount(inGameId: string): GameRead | null {
  if (!inGameId) return null;
  const game = gameReads.get(inGameId);
  if (game) return game;
  if (!gameAskedFor.has(inGameId)) {
    gameAskedFor.add(inGameId);
    gameToRead.push(inGameId);
    if (gameToRead.length === 1) {
      window.setTimeout(() => {
        const ids = gameToRead;
        gameToRead = [];
        void rereadGameData(ids);
      }, 0);
    }
  }
  return null;
}

// The members of one of our alliances, from its roster as the game last showed it. A
// player who moved shows only on the newer roster. Null until the rosters are read.
function rosterMembersOf(allianceId: string): RosterEntry[] | null {
  if (!rostersRead) return null;
  const tag = alliances.find(one => one.id === allianceId)?.tag;
  if (!tag) return [];
  return Array.from(rosterEntries.values()).filter(one => one.tag === tag && one.state === Number(STATE_NUMBER));
}

// A game account's troops for the working pages: the tier from the game ("FC10 Exalted")
// and the skill level kept per in-game ID; null while the game is being read.
// skill: the Exalted skill level the player set, 0 included; null when they set none, which is not a 0 (Roxanne,
// 9 Dec: "If someone did not set their skill, they are not at a 0").
function troopsOfAccount(inGameId: string): Record<string, { tier: string; skill: number | null }> | null {
  const game = gameOfAccount(inGameId);
  if (!game) return null;
  const levels = skillsOf(inGameId);
  const troops: Record<string, { tier: string; skill: number | null }> = {};
  for (const [kind] of TROOP_KINDS) {
    const one = game.troops[kind];
    if (!one) continue;
    const word = one.tier >= 12 ? ' Exalted' : one.tier === 11 ? ' Helios' : '';
    troops[kind] = { tier: `FC${one.fc}${word}`, skill: levels[kind] ?? null };
  }
  return troops;
}

// The date a result is recorded under: the run's first day; for SvS, the day of its
// battle, as the SvS history has always been kept; for a part of a bigger event, the
// first day of the whole event.
// The Submissions tab open on a phone.
let openSubmissionTab: SubmissionStatus = 'open';

// A red dot on the menu: a ticket waits for this R4, or one of this member's was resolved
// and they have not opened Submissions since.
// Requests to unlock something on the Hive map, read once signed in (map keepers see all, others their own).
let unlockRequests: UnlockRequest[] | null = null;
let unlockRequestsAsked = false;
function readUnlocksOnce(): void {
  if (!person || unlockRequestsAsked) return;
  unlockRequestsAsked = true;
  readUnlockRequests(Number(STATE_NUMBER)).then(rows => { unlockRequests = rows; draw(); }).catch(() => { unlockRequestsAsked = false; });
}
// A map keeper's answer: approved unlocks it, then the request is marked.
function answerUnlock(id: string, answer: 'approved' | 'declined'): void {
  const one = unlockRequests?.find(row => row.id === id);
  if (!one || !person || !isMapKeeper(person)) return;
  const by = person.userId;
  one.answer = answer;
  draw();
  (answer === 'approved' ? unlockThingAt(Number(STATE_NUMBER), one) : Promise.resolve())
    .then(() => answerUnlockRequest(id, answer, by))
    .catch(error => { one.answer = null; window.alert(`Not saved: ${(error as Error).message}`); })
    .finally(() => draw());
}
function submissionsDot(): boolean {
  if (!person) return false;
  const signedIn = person;
  readUnlocksOnce();
  if (isMapKeeper(signedIn) && (unlockRequests ?? []).some(one => !one.answer)) return true;
  return hasSubmissionsDot(rowsOf('result_submissions'), signedIn.userId, allianceId => leadsAlliance(signedIn, allianceId));
}

// Opening Submissions marks this member's resolved tickets as seen, on every device: at once
// here, and in the database.
let markingSeen = false;
function markSubmissionsSeen(): void {
  const unseen = (rowsOf('result_submissions') ?? []).filter(one =>
    one.submitted_by === person?.userId && one.status !== 'open' && !one.seen_by_submitter);
  if (!unseen.length || markingSeen) return;
  for (const row of unseen) row.seen_by_submitter = true;
  markingSeen = true;
  void markOwnSubmissionsSeen().catch(() => undefined).finally(() => { markingSeen = false; });
}

// A submission approved from its review: saved as the result, through the same way a result's form saves.
async function approveSubmission(id: string): Promise<void> {
  const row = (rowsOf('result_submissions') ?? []).find(one => String(one.id) === id);
  if (!row || !person) return;
  await rereadTables('results', 'result_details', 'result_opponents');
  const values = formOfFields(row.fields as Record<string, string[]>);
  values.set('submission_id', id);
  const text = (name: string) => String(values.get(name) ?? '').trim();
  const existing = savedResultOf(String(row.event_type_id), String(row.event_date), String(row.alliance_id), text('detail_legion') || null);
  const key = [row.event_type_id, row.event_date, row.alliance_id, existing ? existing.id : ''].join('|');
  await rereadTables(...await saveWorkingForm('result', key, text, values, person.userId));
}

// A person as the game shows them: the name and picture of their main account (or their
// first account).
function playerOf(userId: string): { name: string; avatar: string | null } {
  const accounts = (rowsOf('game_accounts') ?? []).filter(one => one.owner_id === userId && one.kind !== 'farm')
    .sort((left, right) => (left.kind === 'main' ? 0 : 1) - (right.kind === 'main' ? 0 : 1) || Number(left.sort_order) - Number(right.sort_order));
  const game = accounts[0] ? gameOfAccount(String(accounts[0].in_game_id)) : null;
  return { name: game?.name ?? '', avatar: game?.avatar ?? null };
}

// The plan the player's alliance keeps for an event, set by its R4s (Roxanne, 27 Nov).
function planNoteOf(eventTypeId: string): string {
  const record = view.myAllianceId
    ? (rowsOf('alliance_records') ?? []).find(one => one.alliance_id === view.myAllianceId) : undefined;
  const notes = record?.event_notes as Record<string, unknown> | null | undefined;
  return notes && typeof notes[eventTypeId] === 'string' ? String(notes[eventTypeId]) : '';
}

// The Championship rounds whose battle has started: only those are asked for when its
// results are added (Roxanne, 27 Nov).
function roundsFoughtIn(occurrence: Occurrence): number {
  if (occurrence.eventTypeId !== 'alliance-championship') return 0;
  const now = nowMinute();
  return (eventStepsByEventType.get(occurrence.eventTypeId) ?? []).filter(step => step.startTimeUtc &&
    stepLabel(step.id) === 'Battle' &&
    (occurrence.startDay + step.dayNumber - 1) * MINUTES_PER_DAY + minutesFromTime(step.startTimeUtc) <= now).length;
}

// Whether a run has something to record yet (Roxanne, 27 Nov: only what already happened is
// asked for): from the phase or step its event names in resultsFrom (Foundry's Battle, a
// Championship's first battle), else from the run's start.
function canRecordResults(occurrence: Occurrence, runStartMinute: number, nearby: Occurrence[]): boolean {
  const from = eventTypeById(occurrence.eventTypeId)?.resultsFrom;
  if (!from) return runStartMinute <= nowMinute();
  const runStartDay = dayFromText(resultRunDate(occurrence, nearby));
  const phase = (phasesByEventType.get(occurrence.eventTypeId) ?? []).find(one => one.id === from);
  const step = (eventStepsByEventType.get(occurrence.eventTypeId) ?? []).find(one => one.id === from);
  const dayNumber = phase?.fromDay ?? step?.dayNumber;
  if (dayNumber === undefined) return runStartMinute <= nowMinute();
  const time = phase?.startTimeUtc ?? step?.startTimeUtc ?? '00:00';
  return (runStartDay + dayNumber - 1) * MINUTES_PER_DAY + minutesFromTime(time) <= nowMinute();
}

function resultRunDate(occurrence: Occurrence, nearby: Occurrence[]): string {
  if (partOfByEventTypeId.get(occurrence.eventTypeId) === 'svs') {
    const battle = nearby.filter(one => one.eventTypeId === 'svs-battle' && one.startDay >= occurrence.startDay - 1)
      .sort((left, right) => left.startDay - right.startDay)[0];
    if (battle) return textFromDay(battle.startDay);
  }
  // Foundry's and Canyon's results are kept on their legions' battle day: the state's week of the event shows the results of
  // the day our legions fought in it (her, 14 Dec 04:41: the 13 Dec result was missing from the calendar's card; 1 Jan
  // 15:23: "make the fix for Canyon. It has to show the results itself too").
  if (LEGION_EVENTS.includes(occurrence.eventTypeId) && occurrence.endDay > occurrence.startDay) {
    const legion = nearby.find(one => one.eventTypeId === occurrence.eventTypeId && one.startDay === one.endDay &&
      one.startDay >= occurrence.startDay && one.startDay <= occurrence.endDay && one.allianceIds.includes(view.myAllianceId ?? ''));
    return textFromDay(legion ? legion.startDay : occurrence.endDay);
  }
  const parentId = partOfByEventTypeId.get(occurrence.eventTypeId);
  const parent = parentId ? nearby.find(one => one.eventTypeId === parentId &&
    one.startDay <= occurrence.startDay && one.endDay >= occurrence.startDay) : undefined;
  return textFromDay((parent ?? occurrence).startDay);
}

// The reward bands of the player's alliance: its Showdown Star Rating's band and its
// Winter Siege and Championship tiers, so its members see their own rewards first.
function ownRewardBands(): Map<string, string> {
  const bands = new Map<string, string>();
  const record = view.myAllianceId
    ? (rowsOf('alliance_records') ?? []).find(one => one.alliance_id === view.myAllianceId) : undefined;
  if (!record) return bands;
  const rating = Number(record.showdown_star_rating);
  if (record.showdown_star_rating !== null && record.showdown_star_rating !== undefined && !Number.isNaN(rating)) {
    bands.set('showdown|star', rating >= 10 ? '10+' : rating >= 6 ? '6-9' : rating >= 3 ? '3-5' : '1-2');
  }
  if (record.winter_siege_tier) bands.set('winter-siege|tier', String(record.winter_siege_tier));
  if (record.championship_tier) bands.set('alliance-championship|group', String(record.championship_tier));
  return bands;
}

// Whether an alliance switched off an event in its results section.
function resultsSwitchedOff(allianceId: string, eventTypeId: string): boolean {
  const record = (rowsOf('alliance_records') ?? []).find(one => one.alliance_id === allianceId);
  return Array.isArray(record?.results_off) && (record.results_off as string[]).includes(eventTypeId);
}

function workingPageMarkup(openPage: string, subPage: string): string {
  const key = openPage + '|' + subPage;
  if (key === 'event|availability') return availabilityPage(workContext());
  if (key === 'event|roster') return currentEventTypeId() === 'tyrant' ? tyrantRosterMarkup() : rosterPage(workContext());
  // The phone's small tabs under each page's tabs (her, 12 Dec): which one is open.
  const tyrantPhoneTabs = () => ({ overview: workChoices.get('ts-phone-overview') ?? '', info: workChoices.get('ts-phone-info') ?? '' });
  if (key === 'event|schedule') { const run = tyrantRunNow(); return run ? tyrantSchedulePage(run.start, nowMinute(), 'all', limitedView() ? { timelineOnly: true } : { ...tyrantMap(run), phoneTab: tyrantPhoneTabs() }) : ''; }
  if (key === 'event|tyrant-info') { const run = tyrantRunNow(); return run ? tyrantSchedulePage(run.start, nowMinute(), 'info', { ...tyrantMap(run), phoneTab: tyrantPhoneTabs() }) : ''; }
  if (key === 'event|tyrant-map') { const run = tyrantRunNow(); return run ? tyrantSchedulePage(run.start, nowMinute(), 'map', tyrantMap(run)) : ''; }
  if (key === 'event|plan') return planPage(workContext());
  if (key === 'alliance|members') return allianceMembersPage(workContext(), allianceFamilyOf(viewedAllianceId()));
  if (key === 'alliance|academies') return academiesPage(workContext());
  // State › Map, the map as it is; My alliance › Hive, the alliance's own plan (her, 18 Dec 23:16).
  if (key === 'alliance|hive' || key === 'state|map') {
    if (!mapCitiesAsked) {
      mapCitiesAsked = true;
      readMapCities(Number(STATE_NUMBER)).then(rows => {
        mapCities = rows.map(row => ({ id: String(row.player_id), name: String(row.name ?? ''), tag: String(row.alliance_tag ?? ''),
          x: Number(row.x), y: Number(row.y),
          furnace: row.furnace === null || row.furnace === undefined || !Number.isFinite(Number(row.furnace)) ? null : Number(row.furnace),
          skin: String(row.skin ?? '') })).filter(city => Number.isFinite(city.x) && Number.isFinite(city.y));
        draw();
      }).catch(() => { mapCitiesAsked = false; });
    }
    const ourTag = allianceById(viewedAllianceId() ?? '')?.tag ?? '';
    const colourOf = (tag: string) => {
      const alliance = alliances.find(one => one.tag === tag) ?? alliances.find(one => one.tag.toUpperCase() === tag.toUpperCase());
      return alliance ? mapColourOf(alliance) : '#8C96A8';
    };
    // Who may place an item: admins and alliance leaders; an alliance's items its own leaders or those of its main
    // alliance (an academy, a connected alliance), as the database allows (supabase/map-elements.sql).
    const canPlace = (allianceId: string | null) => {
      if (isAdmin(person)) return true;
      if (!allianceId) return switchesEvents(person);
      const alliance = allianceById(allianceId);
      return leadsAlliance(person, allianceId) || [alliance?.mainAllianceId, alliance?.connectedToId].some(id => !!id && leadsAlliance(person, id));
    };
    const allianceColour = (allianceId: string) => {
      const alliance = allianceById(allianceId);
      return alliance ? mapColourOf(alliance) : '#8C96A8';
    };
    const family = allianceFamilyOf(viewedAllianceId());
    const allyTags = alliances.filter(one => family.includes(one.id) || (!!one.connectedToId && family.includes(one.connectedToId))).map(one => one.tag);
    // The alliances an item can belong to: the viewer's family first (her, 16:21), then the others in the site's order;
    // those marked as gone last, as they still stand on the map and may come back (her, 18 Dec 03:40: FUN).
    const ordered = [...inAllianceOrder(alliancesStillHere(alliances)), ...inAllianceOrder(alliances.filter(one => one.leftOn))];
    const familyFirst = [...ordered.filter(one => allyTags.includes(one.tag)), ...ordered.filter(one => !allyTags.includes(one.tag))]
      .map(one => ({ id: one.id, tag: one.tag }));
    return hiveMapPage(mapCities, ourTag, colourOf, { stateNumber: Number(STATE_NUMBER), redraw: draw, canPlace, allianceColour, allyTags, alliances: familyFirst,
      isOwner: isOwner(person), isMapKeeper: isMapKeeper(person), isAdmin: isAdmin(person),
      saveSkin: (playerId: string, skin: string) => saveCastleSkin(playerId, skin),
      setsAnySkin: (person?.roles ?? []).length > 0,
      ownPlayerIds: (rowsOf('game_accounts') ?? []).filter(one => one.owner_id === person?.userId && one.in_game_id).map(one => String(one.in_game_id)),
      viewer: person ? { id: person.userId, name: (() => { const main = myGameAccounts().find(one => one.kind === 'main'); return main ? barAccountOf(main).name : person.loginName; })() } : undefined,
      pickList: ordered,
      planOf: key === 'alliance|hive' ? viewedAllianceId() ?? undefined : undefined,
      fortHolders: fortHoldersNow(),
      defaultAllianceId: viewedAllianceId() ?? undefined,
      // A new alliance typed on the Hive map by its tag (her, 16 Dec 15:54): admins add it, approved, after the others.
      addAlliance: isAdmin(person) ? async (tag: string) => {
        const known = alliances.find(one => one.tag.toUpperCase() === tag.toUpperCase());
        if (known) return known.id;
        const id = await addAllianceByTag(tag, Math.max(0, ...alliances.map(one => one.sortOrder)) + 1, person?.userId);
        alliances = await loadAlliances().catch(() => alliances);
        return id;
      } : undefined });
  }
  if (key === 'alliance|results') fillResultPictures();
  if (key === 'alliance|results') return allianceResultsPage(workContext(), Number(STATE_NUMBER), view.filtersOpen, view.resultHistory);
  if (key === 'alliance|opponents') {
    return opponentNotesPage(workContext(), workChoices.get('opponents-others') === 'on', workChoices.get('opponents-all') === 'on');
  }
  if (openPage === 'submissions' && person) {
    const signedIn = person;
    markSubmissionsSeen();
    return submissionsPage({ rows: rowsOf('result_submissions'), playerOf,
      isReviewer: isAdmin(signedIn) || isMapKeeper(signedIn) || signedIn.roles.some(one => one.role === 'alliance_manager'),
      openTab: openSubmissionTab, openId: view.openSubmission,
      verdictOf: submittedVerdict, resultOf: row => submittedResultCard(workContext(), Number(STATE_NUMBER), row),
      leads: allianceId => leadsAlliance(signedIn, allianceId),
      unlocks: unlockRequests ?? [], isMapKeeper: isMapKeeper(signedIn) });
  }
  if (key === 'map|territory') return territoryPage(workContext());
  if (key === 'map|facilities') return facilitiesPage(workContext());
  if (openPage === 'admin' && isAdmin(person)) {
    if (subPage === 'settings') return adminPage(workContext());
    if (subPage === 'skills') return skillsPage(rowsOf);
  }
  return '';
}

// The alliance My alliance shows: the character's own, or for an admin the one picked above the page (Roxanne,
// 3 Dec: "Just for now, I need to be able to pick each of those alliances for myself because I need to see how they
// all look").
// The state's cities for the Hive map, read once when it first opens.
let mapCities: MapCity[] | null = null;
let mapCitiesAsked = false;

function viewedAllianceId(): string | null {
  return (isAdmin(person) ? workChoices.get('alliance-view') : '') || view.myAllianceId;
}

// The inbox: a page on a phone, a window on a computer. A published notice opens the page it is about.
function inboxClick(target: HTMLElement): boolean {
  const pressed = target.closest<HTMLElement>('[data-inbox]');
  if (!pressed || target.closest('[data-login-help], [data-bug]')) return false;
  const [what, part] = (pressed.dataset.inbox as string).split('|');
  if (what === 'stay') return false;
  closeInbox();
  if (what === 'open') {
    if (window.innerWidth < PHONE_WIDTH) { openSection('inbox'); view.filtersOpen = false; startAtTop.wholePage = true; } else openInboxWindow();
  } else if (what === 'go') {
    openSection('event');
    showEvent(part.startsWith('tyrant') ? 'tyrant' : 'svs');
    view.openSubPage = part.startsWith('tyrant') ? 'schedule' : part === 'plan' ? 'battle' : 'battle-map';
    startAtTop.wholePage = true;
  }
  draw();
  return true;
}

// The controls that belong to the open page, shown in the page head.
// On the preview, Fortress can show made-up alliances in place of the real ones, to see a page as it looks in use
// (Roxanne, 8 Dec). They live only in this browser tab: nothing is saved (data/preview-sample.ts).
let realFortAssignments: FortAssignment[] | null = null;
let sampleFortAssignments: FortAssignment[] | null = null;
function madeUpFortAssignments(): FortAssignment[] {
  const shownSeason = fortPlaceOf(playedFortBattleDay()).season;
  const here = alliancesStillHere(alliances);
  const mains = here.filter(one => !one.mainAllianceId).slice(0, 4);
  const forts = Array.from({ length: 12 }, (_, index) => 'F' + (index + 1)).concat(Array.from({ length: 4 }, (_, index) => 'SH' + (index + 1)));
  const rows: FortAssignment[] = [];
  // The same made-up holders every time, from a fixed start.
  let seed = 8;
  const next = (count: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * count); };
  for (const season of [shownSeason - 1, shownSeason, shownSeason + 1]) {
    for (let phase = 1; phase <= 8; phase++) {
      for (const fort of forts) {
        // Strongholds go to the main alliances; forts to any alliance, academies included.
        const pool = fort.startsWith('SH') ? mains : here;
        if (pool.length === 0) continue;
        rows.push({ id: -(rows.length + 1), season, phase, fort, allianceId: pool[next(pool.length)].id, creditedTo: '',
          reservedForLeads: 0, battleTimeUtc: null });
      }
    }
  }
  return rows;
}
function usePreviewSample(): void {
  const wanted = isPreview && workChoices.get('preview-forts') === 'sample';
  previewSample.on = wanted;
  if (wanted && fortAssignments !== sampleFortAssignments) {
    realFortAssignments = fortAssignments;
    sampleFortAssignments = madeUpFortAssignments();
    fortAssignments = sampleFortAssignments;
  } else if (!wanted && fortAssignments === sampleFortAssignments && realFortAssignments) {
    fortAssignments = realFortAssignments;
  }
}

function pageControls(openPage: string, subPage: string): string {
  if (openPage === 'event' && subPage === 'battle' && currentEventTypeId() === 'svs') return battleSwitch();
  // Preparation: the phone's card tabs and the R4s' gear.
  if (openPage === 'event' && subPage === 'preparation' && currentEventTypeId() === 'svs') return prepControls(managesPreparation(person));
  if (openPage === 'event' && subPage === 'roster' && currentEventTypeId() === 'tyrant') return tyrantRosterControls();
  // Frostdragon Tyrant's test switch for admins, a small box by the tabs (her, 12 Dec: "just put a checkbox ... It's just for
  // debugging"): on, the Overview shows the test slider to step through the event.
  if (openPage === 'event' && (subPage === 'schedule' || subPage === '') && currentEventTypeId() === 'tyrant' && isAdmin(person)) {
    return `<label class="ts-test-switch" title="Test"><input type="checkbox" data-ts-test${(window as any).TS_TEST_ON ? ' checked' : ''}><span>Test</span></label>`;
  }
  if (openPage === 'fortress' && isPreview && subPage !== 'leads') {
    return choiceRow('preview-forts', [['real', 'Real'], ['sample', 'Made-up alliances']], workChoices.get('preview-forts') === 'sample' ? 'sample' : 'real');
  }
  // The alliance's Times: the time swap (her, 3 Dec: "make it clear that is UTC and swap to my time"), and for an
  // admin the alliance picker on Times and Members.
  if (openPage === 'alliance' && (subPage === 'times' || subPage === 'members')) {
    const mains = alliancesStillHere(alliances).filter(one => !one.mainAllianceId);
    const viewed = viewedAllianceId();
    const viewedMain = alliances.find(one => one.id === viewed)?.mainAllianceId ?? viewed ?? '';
    const picker = isAdmin(person) ? choiceRow('alliance-view', mains.map(one => [one.id, one.tag] as [string, string]), viewedMain) : '';
    return picker + (subPage === 'times' ? timeSwapButton() : '');
  }
  // My alliance · Results: Settings at the right of the tabs, where Edit sits (her, 12 Dec).
  if (openPage === 'alliance' && subPage === 'results') {
    const context = workContext();
    return allianceResultsControls(!!context.myAllianceId && context.leads(context.myAllianceId) &&
      (!view.resultHistory || EVENTS_WITH_RESULT_SETTINGS.includes(view.resultHistory)), view.filtersOpen);
  }
  if (openPage === 'transfers' && subPage === 'timeline') return predictionsControlsMarkup();
  // Invites on a computer: Add and Edit in the tabs row (Roxanne, 7 Dec).
  if (openPage === 'transfers' && subPage === 'invites') return invitesRowActions(invitesContext());
  if ((openPage === 'state' && subPage === 'leaderboards') || (openPage === 'event' && subPage === 'side-by-side')) {
    const runDate = openPage === 'event' && currentEventTypeId() === 'svs' ? lastSvsRun() : null;
    const opponentState = runDate ? svsOpponentOf(runDate).state : null;
    return leaderboardsControls(boardFilter().count, view.filtersOpen, FUNNEL_ICON,
      opponentState ? versusMarkup(Number(STATE_NUMBER), opponentState) : '');
  }
  if (openPage === 'admin' && subPage === 'compare') {
    return leaderboardsControls(boardFilter().count, view.filtersOpen, FUNNEL_ICON,
      compareBoxesMarkup(comparison?.row?.left_state ? Number(comparison.row.left_state) : null,
        comparison?.row?.right_state ? Number(comparison.row.right_state) : null));
  }
  return '';
}

// Every drawing replaces the whole page, so the scrolled boxes would start again at
// the top after any tap. Where each one was is noted before and put back after, unless
// the tap asked for that box to start at the top, as the old app did when a day, an
// event or another month opened.
const startAtTop = { calendar: false, panel: false, wholePage: false };

// The boxes that scroll on their own besides the calendar and the panels: the Invites
// lists, Records, a profile, the New group list, the filters, a pop-up's list, and a
// working page on a computer. Each is put back where it was after a drawing.
const KEPT_BOXES = '.inv .lists, .inv .rscroll, .inv .prof-card, .inv .sheet, .inv .ng-list, .inv .ng-who, ' +
  '.filters-scroll, .leave-prompt-box, .fort-board.fort-season, .season-merge .fp-side, .work-page, .admin-page, .sp-spots, .sp-forms, .sp-bscroll, .sp-trees, .sp-tree-slot, .sp-export-view, .prep-rows';

// The kept boxes, each named by its classes (the ones that change with what is shown,
// like the faded edges, left out) and its place among the boxes named the same.
function keptBoxesOf(app: HTMLElement): [string, HTMLElement][] {
  const seen = new Map<string, number>();
  return Array.from(app.querySelectorAll<HTMLElement>(KEPT_BOXES)).map(box => {
    const name = Array.from(box.classList).filter(one => !/^more-/.test(one)).sort().join('.');
    const count = seen.get(name) ?? 0;
    seen.set(name, count + 1);
    return [name + '#' + count, box] as [string, HTMLElement];
  });
}

interface ScrollPlaces {
  window: number;
  calendar: number;
  panel: number;
  eventBody: number;
  weeks: number;
  // Each kept box by what it is (its classes, and which one of those it is).
  inviteBoxes: Map<string, number>;
}

function scrollPlaces(app: HTMLElement): ScrollPlaces {
  return {
    window: window.scrollY,
    calendar: app.querySelector<HTMLElement>('.calendar-panel')?.scrollTop ?? 0,
    weeks: app.querySelector<HTMLElement>('.calendar-panel .weeks')?.scrollTop ?? 0,
    panel: app.querySelector<HTMLElement>('.day-panel')?.scrollTop ?? 0,
    eventBody: app.querySelector<HTMLElement>('.event-page-body')?.scrollTop ?? 0,
    // Every list in a box of its own stays where it was while things in it are ticked
    // (Roxanne, 27 Nov: "I don't want my list to jump when I'm selecting things").
    inviteBoxes: new Map(keptBoxesOf(app).map(([key, box]) => [key, box.scrollTop]))
  };
}

// The Labyrinth's stages opened or closed by the player; null until they tap the title,
// and then a phone starts with them closed and a computer with them open (owner, 25 Nov).
let labyrinthOpen: boolean | null = null;
// The profile's Arena team opened or closed on a phone; null until the player taps it.
let arenaOpen: boolean | null = null;
// The Player form's open pick list (time zone, birthday day or month, languages), if any.
let personPickOpen: string | null = null;
// The profile's parts closed on a phone (Player, Troops, Leaderboards).
const closedProfileParts = new Set<string>();

// While the characters are edited (25 Nov): the one picked for editing, and the one
// waiting for its removal to be confirmed.
let pickedCharacter: string | null = null;
let removingCharacter: string | null = null;

// Removing a character, once confirmed in the pop-up (owner, 25 Nov): it goes at once,
// whatever else is being edited. The one the player was on gives way to the main.
async function removeCharacter(id: string): Promise<void> {
  try {
    await removeGameAccount(Number(id));
  } catch (problem) {
    removingCharacter = null;
    draw();
    showPlayerNote('kinds', problem instanceof Error ? problem.message : String(problem));
    return;
  }
  removingCharacter = null;
  if (pickedCharacter === id) pickedCharacter = null;
  tableRows.set('game_accounts', (tableRows.get('game_accounts') ?? []).filter(row => String(row.id) !== id));
  delete kindsDraft['kind:' + id];
  if (typeof openGameAccount === 'number' && String(openGameAccount) === id) {
    const main = myGameAccounts().find(one => one.kind === 'main');
    openGameAccount = main ? Number(main.id) : null;
  }
  // With only the main left there is nothing more to set.
  if (allMyAccounts().length < 2) { dropDraft('kinds'); playerEditing.delete('kinds'); }
  draw();
}

// Set when the month opens from the week: it starts at its top and glides down to this week.
let glideToToday = false;

// Moves the window (phone) or the weeks' box (computer) to a place in a short, easing glide.
function glide(scroller: HTMLElement | null, to: number): void {
  const from = scroller ? scroller.scrollTop : window.scrollY;
  const length = 750;
  let started = 0;
  const stepTo = (place: number) => { if (scroller) scroller.scrollTop = place; else window.scrollTo(0, place); };
  const frame = (time: number) => {
    if (!started) started = time;
    const done = Math.min(1, (time - started) / length);
    const eased = done < 0.5 ? 4 * done * done * done : 1 - Math.pow(-2 * done + 2, 3) / 2;
    stepTo(from + (to - from) * eased);
    if (done < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// The month opened from the week: at its top first, then down to this week, which ends
// right under the day names.
function glideDownToToday(calendar: HTMLElement, weeks: HTMLElement | null): void {
  const todayRow = calendar.querySelector<HTMLElement>('.day-box.today')?.closest<HTMLElement>('.week-row');
  if (!todayRow) return;
  if (weeks && weeks.scrollHeight > weeks.clientHeight + 1) {
    weeks.scrollTop = 0;
    const most = weeks.scrollHeight - weeks.clientHeight;
    glide(weeks, Math.min(most, todayRow.getBoundingClientRect().top - weeks.getBoundingClientRect().top));
    return;
  }
  window.scrollTo(0, 0);
  glide(null, phonePlaceOfWeek(calendar, todayRow));
}

// On a phone: where the window scrolls to so a week sits right under the calendar's held
// top (the top bar, the controls and the day names), as far as the page goes.
function phonePlaceOfWeek(calendar: HTMLElement, row: HTMLElement): number {
  const names = calendar.querySelector<HTMLElement>('.weekday-names');
  const top = document.querySelector<HTMLElement>('.top-bar')?.getBoundingClientRect().height ?? 0;
  const toolbar = document.querySelector<HTMLElement>('.page > .toolbar')?.getBoundingClientRect().height ?? 0;
  const under = top + toolbar + 5 + (names?.offsetHeight ?? 0);
  const most = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(most, window.scrollY + row.getBoundingClientRect().top - under));
}

// Whether the calendar has been drawn yet in this visit: its first drawing shows today.
let calendarShownBefore = false;

// Today's week in sight when the calendar opens (24 Nov): on a computer the weeks' box
// scrolls so today's week is the first one, or as far as it goes near the month's end. A
// month without today starts at its top.
function showToday(calendar: HTMLElement, weeks: HTMLElement | null): void {
  const todayRow = calendar.querySelector<HTMLElement>('.day-box.today')?.closest<HTMLElement>('.week-row');
  if (weeks && weeks.scrollHeight > weeks.clientHeight + 1) {
    weeks.scrollTop = todayRow ? weeks.scrollTop + todayRow.getBoundingClientRect().top - weeks.getBoundingClientRect().top : 0;
  }
  // On a phone the calendar opens at its top, with Next up and Then showing (owner, 25 Nov);
  // Today glides down to this week (glideDownToToday).
}

function putBackScrollPlaces(app: HTMLElement, places: ScrollPlaces): void {
  const calendar = app.querySelector<HTMLElement>('.calendar-panel');
  const panel = app.querySelector<HTMLElement>('.day-panel');
  const eventBody = app.querySelector<HTMLElement>('.event-page-body');
  const weeks = calendar?.querySelector<HTMLElement>('.weeks') ?? null;
  // The calendar opening (the site, the section, Today, another month or view) shows today.
  const showsToday = startAtTop.wholePage || startAtTop.calendar || !calendarShownBefore;
  if (startAtTop.wholePage) {
    window.scrollTo(0, 0);
    if (calendar) calendar.scrollTop = 0;
    if (panel) panel.scrollTop = 0;
    if (eventBody) eventBody.scrollTop = 0;
  } else {
    window.scrollTo(0, places.window);
    if (calendar) calendar.scrollTop = startAtTop.calendar ? 0 : places.calendar;
    if (weeks) weeks.scrollTop = places.weeks;
    if (panel) panel.scrollTop = startAtTop.panel ? 0 : places.panel;
    if (eventBody) eventBody.scrollTop = startAtTop.panel ? 0 : places.eventBody;
    for (const [key, box] of keptBoxesOf(app)) box.scrollTop = places.inviteBoxes.get(key) ?? 0;
  }
  // The site's first drawing on a phone starts at the top, whatever the browser kept
  // from before a reload (owner, 25 Nov).
  if (calendar && !calendarShownBefore && window.innerWidth < 1000) window.scrollTo(0, 0);
  if (calendar) {
    if (showsToday && glideToToday) glideDownToToday(calendar, weeks);
    else if (showsToday) showToday(calendar, weeks);
    glideToToday = false;
    calendarShownBefore = true;
  }
  startAtTop.calendar = false;
  startAtTop.panel = false;
  startAtTop.wholePage = false;
}

// The event a form was opened on. Moving to another event, page or day closes it.
let editingPlace = '';

// What has to follow each drawing of the page (the day names held on a phone).
const afterEachDraw: (() => void)[] = [];

// Reads that finish in the background draw the page once per frame, not once each.
let drawWaiting = false;
let battlesWarmed = false;
let waitsQuietly = true;
function drawSoon(isQuiet = false): void {
  if (!isQuiet) waitsQuietly = false;
  if (drawWaiting) return;
  drawWaiting = true;
  requestAnimationFrame(() => {
    const isAllQuiet = waitsQuietly;
    drawWaiting = false;
    waitsQuietly = true;
    if (isAllQuiet) drawQuietly(); else draw();
  });
}

// The page put in place. Its pictures are the ones already on the screen wherever they are the same: an iPhone shows a new
// picture empty for a moment, so every drawing made them blink (Tif's video, her, 29 Dec 10:19).
let shownMarkup = '';
// Drawn because something was read again, not because someone did something: the same page is left as it stands.
let drawsQuietly = false;
let isPageSame = false;
const withoutClock = (markup: string) => markup.replace(/(id="clockTime"[^>]*>)[^<]*/, '$1');
function putPage(app: HTMLElement, markup: string): boolean {
  const next = withoutClock(markup);
  isPageSame = drawsQuietly && next === shownMarkup && app.childElementCount > 0;
  if (isPageSame) return false;
  shownMarkup = next;
  const shown = new Map<string, HTMLImageElement[]>();
  for (const picture of Array.from(app.querySelectorAll('img'))) {
    if (!picture.complete || !picture.naturalWidth) continue;
    const same = shown.get(picture.outerHTML);
    if (same) same.push(picture); else shown.set(picture.outerHTML, [picture]);
  }
  app.innerHTML = markup;
  if (shown.size) for (const picture of Array.from(app.querySelectorAll('img'))) {
    const kept = shown.get(picture.outerHTML)?.pop();
    if (kept) picture.replaceWith(kept);
  }
  return true;
}
function drawQuietly(): void {
  drawsQuietly = true;
  try { draw(); } finally { drawsQuietly = false; }
}

function draw(): void {
  leaveCardTimesWhenGone();
  maybeAskAvailability();
  const app = document.getElementById('app');
  if (!app) return;
  keepRowScrolls(app);
  // Linked players show their current names (data/current-players.ts): the rosters are read once someone signs in.
  if (person && !rostersRead && !rostersAsked) statePlayers();
  // Players' nicknames, read once someone signs in (only the maps use them).
  if (person) readNicknamesOnce(() => draw());
  const place = view.openPage + '|' + (view.openEventKey ?? '') + '|' + view.chosenDay;
  if (place !== editingPlace) {
    if (editingPlace) view.editing = null;
    if (editingPlace) closeTimes();
    // Another event's rows start closed.
    if (editingPlace.split('|')[1] !== (view.openEventKey ?? '')) view.openPointRows.clear();
    editingPlace = place;
  }
  const places = scrollPlaces(app);
  // A field being typed in keeps its place when the page is redrawn around it (an id
  // being looked up redraws what is under it).
  const typing = document.activeElement instanceof HTMLInputElement && document.activeElement.id ? document.activeElement : null;
  const typingPlace = typing ? { id: typing.id, at: typing.selectionStart } : null;
  isPageSame = false;
  drawPage(app);
  if (isPageSame) return;
  if (shownProfile) app.insertAdjacentHTML('beforeend', shownProfileMarkup());
  // A profile in a card has its names fitted as the person's own page: whole, never cut.
  const profileInCard = app.querySelector<HTMLElement>('.prof-card');
  if (profileInCard) fitPlayerPage(profileInCard);
  const shownEvent = view.openPage === 'event' ? currentEventTypeId() : null;
  if (shownEvent) warmEvent(shownEvent);
  // A battle under way is read once the site has opened, so its pages are ready before anyone taps them.
  if (person && !battlesWarmed) {
    battlesWarmed = true;
    window.setTimeout(() => { if (svsCastle()) warmEvent('svs'); if (tyrantRunNow()) warmEvent('tyrant'); }, 1500);
  }
  putBackScrollPlaces(app, places);
  const again = typingPlace ? document.getElementById(typingPlace.id) : null;
  if (again instanceof HTMLInputElement && typingPlace) {
    again.focus();
    if (typingPlace.at !== null) again.setSelectionRange(typingPlace.at, typingPlace.at);
  }
  if (view.scrollsToMarkedRow) {
    view.scrollsToMarkedRow = false;
    scrollToMarkedRow(app);
  }
  // On a phone the day's panel is a sheet over the page. While it is up, the page under
  // it is hidden, so the sheet can fade at its edges into the same background.
  app.classList.toggle('sheet-open', view.isPanelOpen && view.openPage === 'calendar');
  matchSeasonSide(app);
  keepDraftListOnScreen(app);
  watchScrollEdges(app);
  layOutTimelineDots(app);
  drawFoundryResults(app);
  fitPrepNames(app);
  layOutResultPanels(app);
  // An event's results history in the event's colour: the tabs, the gear, everything (her, 15 Dec 05:03).
  const historyColour = app.querySelector<HTMLElement>('.result-history')?.dataset.colour ?? '';
  for (const page of Array.from(app.querySelectorAll<HTMLElement>('.page'))) {
    if (historyColour && page.querySelector('.result-history')) page.style.setProperty('--section', historyColour);
    else page.style.removeProperty('--section');
  }
  showOpenTab(app);
  sizeLabelSlots(app);
  fitRewardLabels(app);
  placeRewardLines(app);
  // After the rows have their final size, so a row of more than six knows it scrolls and fades its seventh reward.
  watchSidewaysEdges(app);
  drawTabBands(app);
  drawTopBarCutout();
  const svsEditor = document.getElementById(SVS_EDIT_FORM_ID);
  if (svsEditor instanceof HTMLFormElement) updateSvsEditor(svsEditor);
  for (const step of afterEachDraw) step();
  watchTableEdges(app);
  app.insertAdjacentHTML('beforeend', removeAskMarkup());
  syncHistory();
  const shownSubPage = pageById(view.openPage) ? openSubPageId() : '';
  if (shownSubPage) view.openSubPages.set(view.openPage, shownSubPage);
  rememberChoices();
}

// A section opens on the page looked at last in it, when it still shows that page; else on its first
// (Roxanne, 3 Dec: "open on the tab the user last checked").
function openSection(pageId: string): void {
  view.openPage = pageId;
  const kept = view.openSubPages.get(pageId) ?? '';
  const page = pageById(pageId);
  view.openSubPage = kept && page && shownSubPages(page, currentEventTypeId(), isAdmin(person), seesAsGuest(person), limitedView()).some(sub => sub.id === kept)
    ? kept : '';
}

// Remove and Unlink on the working pages ask in the site's pop-up, never "Tap again to remove" (Roxanne, 28 Nov:
// "I need the pop-up that confirms the deletion. That's how we did it everywhere").
function removeAskMarkup(): string {
  const edit = view.editing ?? '';
  const parts = edit.split('|');
  if (parts[0] !== 'remove' && parts[0] !== 'unlink') return '';
  const row = parts[0] === 'remove' ? (rowsOf(parts[1]) ?? []).find(one => String(one.id) === parts[2]) : undefined;
  const named = (text: unknown) => text ? `<span class="times-nowrap">${escapeForPage(String(text))}</span>` : '';
  const question = parts[0] === 'unlink'
    ? `Unlink ${named(allianceTag(parts[1])) || 'this academy'} from its main alliance?`
    : parts[1] === 'account_roles' ? `Remove this role${row?.role ? ' (' + escapeForPage((ROLE_NAMES[String(row.role)] ?? String(row.role).replace(/_/g, ' ')).toLowerCase()) + ')' : ''}?`
    : `Are you sure you want to remove ${named(row?.in_game_name) || 'this row'}?`;
  return '<div class="leave-prompt" data-cancel-edit><div class="leave-prompt-box glass" role="dialog" aria-modal="true">' +
    `<p class="leave-prompt-text">${question}</p>` +
    '<div class="leave-prompt-actions"><button type="button" class="ghost-button" data-cancel-edit>Cancel</button>' +
    `<button type="button" class="danger-button" data-remove-yes="${escapeForPage(edit)}">${parts[0] === 'unlink' ? 'Unlink' : 'Remove'}</button>` +
    '</div></div></div>';
}

// The player's choices are kept between visits, as the old app kept them.
// Kept on this device at every draw, and with the login a second after the last change
// (only when something changed), so a signed-in player finds them on any device.
let choicesSavedWithLogin = '';
let choicesSaveTimer = 0;
function rememberChoices(): void {
  const choices: Preferences = {
    categories: Array.from(view.shownCategories),
    hiddenEvents: Array.from(view.hiddenEvents),
    followedScheduleIds: Array.from(view.followedScheduleIds),
    hiddenScheduleIds: Array.from(view.hiddenScheduleIds),
    calendarView: view.calendarView,
    timeMode: currentTimeMode(),
    myAllianceId: view.myAllianceId,
    openInfoTab: view.openInfoTab,
    openSubPages: Object.fromEntries(view.openSubPages),
    rewardLists: Object.fromEntries(view.rewardView.openList),
    rewardBands: Object.fromEntries(view.rewardView.openBand),
    foundryLegion: workChoices.get('foundry-legion') ?? '',
    opponentNotes: { others: workChoices.get('opponents-others') ?? '', all: workChoices.get('opponents-all') ?? '' },
    activeGameAccountId: typeof openGameAccount === 'number' ? openGameAccount : null,
    transfers: {
      svs: view.predictionShowsSvs, sunfire: view.predictionShowsSunfire,
      scope: view.predictionScope === 'mine' ? 'mine' : 'all', groups: view.predictionMergesGroups
    },
    leaderboards: {
      order: view.boardFilters.state.order, hidden: Array.from(view.boardFilters.state.hidden), count: view.boardFilters.state.count
    },
    svsLeaderboards: {
      order: view.boardFilters.svs.order, hidden: Array.from(view.boardFilters.svs.hidden), count: view.boardFilters.svs.count
    },
    compareLeaderboards: {
      order: view.boardFilters.compare.order, hidden: Array.from(view.boardFilters.compare.hidden),
      count: view.boardFilters.compare.count
    }
  };
  writePreferences(choices);
  const text = JSON.stringify(choices);
  if (!person || text === choicesSavedWithLogin) return;
  const userId = person.userId;
  window.clearTimeout(choicesSaveTimer);
  choicesSaveTimer = window.setTimeout(() => {
    void savePreferencesWithLogin(userId, choices).then(() => { choicesSavedWithLogin = text; }).catch(() => undefined);
  }, 1000);
}

// The choices kept from the last visit: the login's when signed in (the same on every
// device), otherwise this device's. An alliance that has left the state since, or a
// category the site no longer has, is dropped.
function applyKeptChoices(): void {
  const withLogin = person?.preferences ? preferencesFrom(person.preferences) : null;
  const kept = withLogin && Object.keys(withLogin).length > 0 ? withLogin : readPreferences();
  if (withLogin && Object.keys(withLogin).length > 0) choicesSavedWithLogin = JSON.stringify(person?.preferences);
  if (kept.transfers) {
    view.predictionShowsSvs = kept.transfers.svs;
    view.predictionShowsSunfire = kept.transfers.sunfire;
    view.predictionScope = kept.transfers.scope;
    view.predictionMergesGroups = kept.transfers.groups;
  }
  if (kept.openInfoTab) view.openInfoTab = kept.openInfoTab;
  const mapOf = (tabs: Record<string, string> | undefined, into: Map<string, string>) => {
    if (!tabs) return;
    into.clear();
    for (const [name, tab] of Object.entries(tabs)) into.set(name, tab);
  };
  mapOf(kept.openSubPages, view.openSubPages);
  mapOf(kept.rewardLists, view.rewardView.openList);
  mapOf(kept.rewardBands, view.rewardView.openBand);
  if (kept.foundryLegion) workChoices.set('foundry-legion', kept.foundryLegion);
  // Side by side starts from the one filter both pages had until 29 Nov, so nothing set there is lost.
  const filterFrom = (kept: { order: string[]; hidden: string[]; count: number }) =>
    ({ order: kept.order, hidden: new Set(kept.hidden), count: kept.count });
  if (kept.leaderboards) view.boardFilters.state = filterFrom(kept.leaderboards);
  const svsKept = kept.svsLeaderboards ?? kept.leaderboards;
  if (svsKept) view.boardFilters.svs = filterFrom(svsKept);
  if (kept.compareLeaderboards) view.boardFilters.compare = filterFrom(kept.compareLeaderboards);
  if (typeof kept.activeGameAccountId === 'number') openGameAccount = kept.activeGameAccountId;
  if (kept.opponentNotes) {
    workChoices.set('opponents-others', kept.opponentNotes.others);
    workChoices.set('opponents-all', kept.opponentNotes.all);
  }
  if (kept.categories) {
    view.shownCategories = new Set(kept.categories.filter(id => CATEGORY_ORDER.includes(id)));
  }
  if (kept.hiddenEvents) view.hiddenEvents = new Set(kept.hiddenEvents);
  if (kept.followedScheduleIds) view.followedScheduleIds = new Set(kept.followedScheduleIds);
  if (kept.hiddenScheduleIds) view.hiddenScheduleIds = new Set(kept.hiddenScheduleIds);
  if (kept.calendarView) view.calendarView = kept.calendarView;
  // A year view kept from before it was set aside opens as the month.
  if (view.calendarView === 'year' && !YEAR_VIEW_SHOWN) view.calendarView = 'month';
  if (kept.timeMode) setTimeMode(kept.timeMode);
  if (kept.myAllianceId !== undefined) {
    const isStillHere = kept.myAllianceId === null ||
      alliancesStillHere(alliances).some(one => one.id === kept.myAllianceId);
    view.myAllianceId = isStillHere ? kept.myAllianceId : null;
  }
}

// Rows that scroll sideways when their names do not fit: the sections in the top band
// on a phone, a section's pages, and an event's tabs. The open one is always brought
// into view, clear of the fade, and the row fades at an edge while there are more names
// past it.
const SIDEWAYS_ROWS: [string, string][] = [
  ['.main-nav', '.nav-tab[aria-current="page"]'],
  ['.section-tabs', '.section-tab[aria-current="page"]'],
  ['.info-tabs', '.info-tab[aria-selected="true"]']
];
// As wide as the fade at a row's edge (shell.css), so the open name is never under it.
const ROW_FADE_WIDTH = 36;

// Where each tab row was scrolled before a redraw, by the tabs it holds: a redraw keeps the row where it was, and the
// row moves only when the tab just opened is partly hidden, by just enough to show it (her, 6 Dec: "it jumps when I
// select one tab or another. The icons should stay in place").
const keptRowScroll = new Map<string, number>();
function rowKey(selector: string, row: HTMLElement): string {
  return selector + '|' + Array.from(row.children).map(tab => (tab as HTMLElement).dataset.infoTab ?? tab.textContent ?? '').join(',');
}
function keepRowScrolls(app: HTMLElement): void {
  for (const [rowSelector] of SIDEWAYS_ROWS) {
    if (rowSelector === '.main-nav') continue;
    const row = app.querySelector<HTMLElement>(rowSelector);
    if (row) keptRowScroll.set(rowKey(rowSelector, row), row.scrollLeft);
  }
}

// The sections in the top band keep the open one in the middle (Roxanne, 26 Nov: "the name
// of the event has to be centered in the navigation bar, unless we scroll it"). Once the
// bar is scrolled by hand it stays where it was put, until another section is opened.
let mainNavByHand: { section: string; left: number } | null = null;

function centreOpenSection(row: HTMLElement, open: HTMLElement): void {
  const section = open.dataset.page ?? '';
  if (mainNavByHand && mainNavByHand.section !== section) mainNavByHand = null;
  const centred = open.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft + open.offsetWidth / 2 - row.clientWidth / 2;
  row.scrollLeft = mainNavByHand ? mainNavByHand.left : Math.max(0, centred);
  const setTo = row.scrollLeft;
  row.addEventListener('scroll', () => {
    if (Math.abs(row.scrollLeft - setTo) > 1) mainNavByHand = { section, left: row.scrollLeft };
  }, { passive: true });
}

// A page's tabs that would be cut come closer together when that makes all of them fit, on any page (her, 28 Dec 04:43:
// "this has to happen when tabs fit. No matter the page"); the letters keep their size. When even the closest is not
// enough, they keep their own space and slide.
const CLOSEST_TABS = 8;
function fitTabs(row: HTMLElement): void {
  row.style.gap = '';
  const missing = row.scrollWidth - row.clientWidth, between = row.children.length - 1;
  if (missing <= 0 || between < 1) return;
  const closer = Math.floor((parseFloat(getComputedStyle(row).columnGap) - missing / between) * 4) / 4;
  if (closer >= CLOSEST_TABS) row.style.gap = closer + 'px';
}
window.addEventListener('resize', () => document.querySelectorAll<HTMLElement>('.section-tabs').forEach(fitTabs));
void document.fonts?.ready.then(() => document.querySelectorAll<HTMLElement>('.section-tabs').forEach(fitTabs));

function showOpenTab(app: HTMLElement): void {
  for (const [rowSelector, openSelector] of SIDEWAYS_ROWS) {
    const row = app.querySelector<HTMLElement>(rowSelector);
    if (!row) continue;
    if (rowSelector === '.section-tabs') fitTabs(row);
    const open = row.querySelector<HTMLElement>(openSelector);
    if (open && rowSelector === '.main-nav') centreOpenSection(row, open);
    else if (open) {
      const kept = keptRowScroll.get(rowKey(rowSelector, row));
      if (kept !== undefined) row.scrollLeft = kept;
      // A band of tabs has no fade at its edges, so it needs no room for one.
      const fadeRoom = row.classList.contains('band-tabs') ? 0 : ROW_FADE_WIDTH;
      const left = open.offsetLeft - row.offsetLeft;
      // The room kept at the right for Edit, or Cancel and Save, is not room the open tab can be seen in.
      const seen = row.clientWidth - (row.parentElement?.classList.contains('info-tab-line') ? parseFloat(getComputedStyle(row).paddingRight) || 0 : 0);
      if (left - fadeRoom < row.scrollLeft) row.scrollLeft = Math.max(0, left - fadeRoom);
      else if (left + open.offsetWidth + fadeRoom > row.scrollLeft + seen) {
        row.scrollLeft = left + open.offsetWidth + fadeRoom - seen;
      }
    }
    const update = () => {
      row.classList.toggle('more-left', row.scrollLeft > 1);
      row.classList.toggle('more-right', row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
      if (rowSelector === '.main-nav') fadeSections(row);
    };
    update();
    row.addEventListener('scroll', update, { passive: true });
  }
}
// On a phone each section fades by itself at the row's edges: the row also holds the band with the open section's
// cutout, which never fades.
function fadeSections(row: HTMLElement): void {
  const onPhone = !window.matchMedia('(min-width: 1000px)').matches;
  const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, fade = ROW_FADE_WIDTH * unit;
  const rowBox = row.getBoundingClientRect();
  const more = { left: row.classList.contains('more-left'), right: row.classList.contains('more-right') };
  const fades = Array.from(row.querySelectorAll<HTMLElement>('.nav-tab')).map(tab => {
    const box = tab.getBoundingClientRect(), start = rowBox.left - box.left, end = rowBox.right - box.left;
    const atLeft = more.left && start + fade > 0, atRight = more.right && end - fade < box.width;
    if (!onPhone || (!atLeft && !atRight)) return { tab, mask: '' };
    return { tab, mask: `linear-gradient(to right, ${[
      atLeft ? `transparent ${start}px, #000 ${start + fade}px` : `#000 ${-fade}px`,
      atRight ? `#000 ${end - fade}px, transparent ${end}px` : '#000 100%'].join(', ')})` };
  });
  for (const { tab, mask } of fades) {
    tab.style.setProperty('-webkit-mask-image', mask);
    tab.style.setProperty('mask-image', mask);
  }
}

// A working page's table that is wider than a phone scrolls sideways; it fades at the
// edge with more past it, so a cut-off column reads as more to see, not as broken.
function watchTableEdges(app: HTMLElement): void {
  for (const box of Array.from(app.querySelectorAll<HTMLElement>('.table-scroll'))) {
    const update = () => {
      box.classList.toggle('more-left', box.scrollLeft > 1);
      box.classList.toggle('more-right', box.scrollLeft + box.clientWidth < box.scrollWidth - 1);
    };
    update();
    box.addEventListener('scroll', update, { passive: true });
    // A pop-up's list (Reward Rates) is hidden until its "i" opens it: measure it again when it opens.
    box.closest('dialog')?.addEventListener('rates-open', () => requestAnimationFrame(update));
  }
}

// The boxes that scroll on their own. Each fades at an edge while there is more to
// scroll past it, instead of cutting the rows off.
const FADING_BOXES = '.event-page-body, .rates-scroll, .day-panel, .calendar-panel, .calendar-panel .weeks, .admin-page, .filters-scroll, .fort-board.fort-season, .season-merge .fp-side, .work-page';

// Reward Rates (Kasia's Wish House): the "i" opens its dialog; the cross or a tap outside it closes it.
// The small pop-up of tiles, under what was tapped on every screen (above it when there is no room under), in its card's own
// colours (Roxanne, 2 Dec: "show it on the phone as we do on the laptop too in this case, the popup has to match the colours
// of the pack").
function showPickBox(box: HTMLDialogElement, tapped: HTMLElement): void {
  const card = tapped.closest<HTMLElement>('.pack-card, .shop-card');
  const place = tapped.getBoundingClientRect();
  // The card's fade alone: the last of its layers, without a pattern over it.
  // Off a card (a shop's points line) it takes the shop's card fade, or the site's pop-up glass.
  const layers = card ? getComputedStyle(card).backgroundImage : getComputedStyle(tapped).getPropertyValue('--card-fade').trim() || 'var(--popup-glass)';
  box.style.background = layers.includes('url(') ? layers.slice(layers.lastIndexOf('linear-gradient(')) : layers;
  box.showModal();
  // Inside the event's panel, never past its edges (Roxanne, 31 Dec: "Why is the first one getting outside of the panel area").
  const panel = tapped.closest<HTMLElement>('.event-page')?.getBoundingClientRect();
  const from = Math.max(8, (panel?.left ?? 0) + 8), to = Math.min(window.innerWidth, panel?.right ?? window.innerWidth) - 8;
  const left = Math.max(from, Math.min(place.left, to - box.offsetWidth));
  const under = place.bottom + 6;
  const top = under + box.offsetHeight + 8 > window.innerHeight ? Math.max(8, place.top - box.offsetHeight - 6) : under;
  Object.assign(box.style, { left: left + 'px', top: top + 'px' });
}

document.addEventListener('click', event => {
  const target = event.target as HTMLElement;
  // A custom chest: a slot opens the small pop-up of its choices under it; one tap on a choice puts it in that slot with
  // the swap mark and closes the pop-up; a filled slot opens it again to swap (Roxanne, 2 Dec).
  const pickSlot = target.closest<HTMLElement>('[data-pick-open]');
  const pickBox = pickSlot?.closest('.pack-card')?.nextElementSibling;
  if (pickSlot && pickBox instanceof HTMLDialogElement) {
    pickBox.dataset.slot = pickSlot.dataset.pickOpen ?? '0';
    showPickBox(pickBox, pickSlot);
    return;
  }
  const chest = target.closest<HTMLElement>('[data-chest-open]');
  if (chest?.nextElementSibling instanceof HTMLDialogElement) {
    showPickBox(chest.nextElementSibling, chest);
    return;
  }
  const reset = target.closest<HTMLElement>('[data-pick-reset]');
  if (reset) {
    for (const slots of Array.from(reset.closest('.event-page')?.querySelectorAll<HTMLElement>('[data-pick-slots]') ?? [])) {
      for (const slot of Array.from(slots.querySelectorAll<HTMLElement>('[data-pick-open]'))) {
        slot.innerHTML = slots.dataset.emptySlot ?? '';
        slot.classList.remove('picked');
      }
    }
    return;
  }
  const choice = target.closest<HTMLElement>('[data-pick-choice]');
  if (choice) {
    const box = choice.closest('dialog');
    const slots = box?.previousElementSibling?.querySelector<HTMLElement>('[data-pick-slots]');
    const slot = slots?.querySelectorAll<HTMLElement>('[data-pick-open]')[Number(box?.dataset.slot ?? 0)];
    const tile = choice.querySelector('.reward-tile')?.outerHTML ?? '';
    if (slot && tile) {
      slot.innerHTML = tile;
      slot.classList.add('picked');
    }
    box?.close();
    return;
  }
  if (target instanceof HTMLDialogElement && target.classList.contains('pick-box')) {
    target.close();
    return;
  }
  const opener = target.closest<HTMLElement>('[data-rates-open]');
  if (opener) {
    const dialog = opener.nextElementSibling;
    if (dialog instanceof HTMLDialogElement) {
      // On a computer it covers the event card; on a phone it comes up from the bottom (event-panel.css).
      const card = opener.closest<HTMLElement>('.event-page');
      if (card && window.matchMedia('(min-width: 1000px)').matches) {
        const place = card.getBoundingClientRect();
        Object.assign(dialog.style, { left: place.left + 'px', top: place.top + 'px', width: place.width + 'px', height: place.height + 'px' });
      } else dialog.removeAttribute('style');
      dialog.showModal();
      dialog.dispatchEvent(new Event('rates-open'));
    }
    return;
  }
  if (target.closest('[data-rates-close]')) target.closest('dialog')?.close();
  else if (target instanceof HTMLDialogElement && target.classList.contains('rates-box')) target.close();
});
// A resized window moves the card: close Reward Rates rather than leave it over the wrong place.
window.addEventListener('resize', () => {
  for (const dialog of Array.from(document.querySelectorAll<HTMLDialogElement>('dialog.rates-box[open]'))) dialog.close();
  const app = document.getElementById('app');
  if (app) matchSeasonSide(app);
});

// The drafts' list opens under its pick; on a phone the pick can sit at the right, so the list moves left until all of it
// is on the screen (her, 26 Dec: a new draft could not be made from the phone).
function keepDraftListOnScreen(app: HTMLElement): void {
  const list = app.querySelector<HTMLElement>('.fp-draft-pick-at > .bt-pick');
  if (!list) return;
  const over = list.getBoundingClientRect().right - (document.documentElement.clientWidth - 8);
  if (over > 0) list.style.left = -over + 'px';
}

// While planning, the side beside the season ends exactly where the season's table ends (her, 17 Dec 00:27: "those are
// not aligned. I have eyes"): its height is measured from the table, and its lines take what is left (fortress.css).
function matchSeasonSide(app: HTMLElement): void {
  for (const merge of Array.from(app.querySelectorAll<HTMLElement>('.season-merge'))) {
    const table = merge.querySelector<HTMLElement>('.fp.season-whole');
    const side = merge.querySelector<HTMLElement>('.fp-side.totals.lines-first');
    if (!table || !side) continue;
    side.style.height = '';
    if (!onComputer()) continue;
    const height = table.getBoundingClientRect().bottom - side.getBoundingClientRect().top;
    if (height > 0) side.style.height = height + 'px';
  }
}

function watchScrollEdges(app: HTMLElement): void {
  for (const box of Array.from(app.querySelectorAll<HTMLElement>(FADING_BOXES))) {
    const update = () => {
      // A box that does not scroll (it shows everything, or the window scrolls it)
      // never fades.
      const overflow = getComputedStyle(box).overflowY;
      const scrolls = (overflow === 'auto' || overflow === 'scroll') &&
        box.scrollHeight > box.clientHeight + 1;
      box.classList.toggle('more-above', scrolls && box.scrollTop > 1);
      box.classList.toggle('more-below', scrolls &&
        box.scrollTop + box.clientHeight < box.scrollHeight - 1);
    };
    update();
    box.addEventListener('scroll', update, { passive: true });
    // A pop-up's list (Reward Rates) is hidden until its "i" opens it: measure it again when it opens.
    box.closest('dialog')?.addEventListener('rates-open', () => requestAnimationFrame(update));
  }
}

// A reward row longer than the six in view scrolls sideways and fades at the side where more rewards are (Roxanne,
// 29 Nov: "keep each on one row").
// The same more-left and more-right fades as the tab rows and tables (shell.css), shorter so the sixth tile still shows.
const REWARD_ROWS = '.event-folds .reward-items, .event-folds .reward-flat';
// A special event's tab band (Roxanne, 5 Dec, her example "version 2"): one picture of the whole band with the open
// tab cut out of it, so the card's own background shows in the tab. The tab is rounded at the top and curves out into
// the band at the bottom. The band runs edge to edge of the card, so the card's body is widened to the card's edges
// and keeps its content where it was. Its card (her, 6 Dec, the "header" idea): the band's colour runs from the card's
// top down to the band's bottom, header and band as one; under it the card is the event's calm body colour.
const BAND_TAB_TOP = 4;        // the open tab starts this far below the band's top
const BAND_TAB_ROUNDING = 9;   // the open tab's top corners
const BAND_TAB_FOOT = 7;       // how far the open tab curves out into the band at the bottom
const BAND_TAB_INSET = 3;      // the open tab is this much narrower than its button on each side
// The header can grow after the panel is drawn (her phone, 6 Dec: a gap between the header's colour and the band, the
// font arriving after the first measure), so the band and card are drawn again whenever a header changes size.
const bandHeads = new Set<HTMLElement>();
const bandHeadWatch = new ResizeObserver(() => {
  for (const head of Array.from(bandHeads)) if (!head.isConnected) { bandHeadWatch.unobserve(head); bandHeads.delete(head); }
  const app = document.getElementById('app');
  if (app) drawTabBands(app);
});
function drawTabBands(app: HTMLElement): void {
  for (const row of Array.from(app.querySelectorAll<HTMLElement>('.info-tabs.band-tabs'))) {
    const card = row.closest<HTMLElement>('.event-page');
    const body = card?.querySelector<HTMLElement>('.event-page-body');
    const openTab = row.querySelector<HTMLElement>('.part-tab[aria-selected="true"]');
    let band: TabBand;
    try { band = JSON.parse(row.dataset.band ?? ''); } catch { continue; }
    if (!card || !body) continue;

    // Measure from the card's own layout, without what an earlier draw set.
    for (const box of [body, row]) {
      box.style.marginLeft = box.style.marginRight = box.style.paddingLeft = box.style.paddingRight = '';
    }
    const cardBorder = parseFloat(getComputedStyle(card).borderLeftWidth) || 0;
    const bleed = body.getBoundingClientRect().left - card.getBoundingClientRect().left - cardBorder;
    for (const box of [body, row]) {
      box.style.marginLeft = box.style.marginRight = `-${bleed}px`;
      box.style.paddingLeft = box.style.paddingRight = `${bleed}px`;
    }

    const width = row.scrollWidth, height = row.offsetHeight;

    // The card: the header's colour ends where the body starts, which is where the band starts when the body has not
    // been scrolled (on the computer only the body scrolls, so the header keeps its colour while the band scrolls away).
    const bandTop = body.getBoundingClientRect().top - card.getBoundingClientRect().top;
    const atBandTop = mixColours(band.top, band.bottom, bandTop / (bandTop + height));
    card.classList.add('band-card');
    const head = card.querySelector<HTMLElement>('.event-page-head');
    if (head && !bandHeads.has(head)) { bandHeads.add(head); bandHeadWatch.observe(head); }
    // The event's pattern runs over the header and the band as one drawing: the header's part on the card, the band's part
    // in the row's own picture.
    const scatter = festivePattern(band.pattern)?.scatter?.(Math.max(width, card.offsetWidth), bandTop + height) ?? '';
    const onHeader = scatter ? `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' ` +
      `width='${card.offsetWidth}' height='${bandTop}'>${scatter}</svg>`)}") no-repeat 0 0,` : '';
    card.style.background = `${onHeader}linear-gradient(180deg,${band.top} 0,${atBandTop} ${bandTop}px,${band.body} ${bandTop}px)${scatter ? ` repeat-x ${band.body}` : ''}`;
    card.style.setProperty('--band-title', band.title);
    card.style.setProperty('--band-subtitle', band.subtitle);
    let outline = `M0 0H${width}V${height}H0Z`;
    if (openTab) {
      const top = BAND_TAB_TOP, round = BAND_TAB_ROUNDING, foot = BAND_TAB_FOOT;
      const left = openTab.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft + BAND_TAB_INSET;
      const right = left + openTab.offsetWidth - 2 * BAND_TAB_INSET;
      outline = `M0 0H${width}V${height}H${right + foot}` +
        `C${right + foot * 0.45} ${height} ${right} ${height - foot * 0.45} ${right} ${height - foot}V${top + round}` +
        `C${right} ${top + round * 0.45} ${right - round * 0.45} ${top} ${right - round} ${top}H${left + round}` +
        `C${left + round * 0.45} ${top} ${left} ${top + round * 0.45} ${left} ${top + round}V${height - foot}` +
        `C${left} ${height - foot * 0.45} ${left - foot * 0.45} ${height} ${left - foot} ${height}H0Z`;
    }
    const picture = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>` +
      `<defs><linearGradient id='band' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${atBandTop}'/>` +
      `<stop offset='1' stop-color='${band.bottom}'/></linearGradient>` +
      (scatter ? `<clipPath id='shape'><path d='${outline}'/></clipPath>` : '') + '</defs>' +
      `<path fill='url(#band)' d='${outline}'/>` + (scatter ? `<g clip-path='url(#shape)'><g transform='translate(0 ${-bandTop})'>${scatter}</g></g>` : '') + '</svg>';
    row.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(picture)}")`;
    row.style.backgroundSize = `${width}px ${height}px`;
  }
}
// The top bar's cutout on a computer (Roxanne, 8 Dec: "what if we used the same thing we do for the special events
// card?", "It doesn't have to be solid, just the cutout", "the cutout less tall"): the bar keeps its own faint tone and
// the open section is a hole in it, shaped as the card's open tab; the bar's lower line runs round the hole.
const TOP_BAR_CUTOUT_TOP = 12; // the hole starts this far below the bar's top, at 16px to 1rem
function drawTopBarCutout(): void {
  const bar = document.querySelector<HTMLElement>('.top-bar');
  const openTab = document.querySelector<HTMLElement>('.main-nav .nav-tab[aria-current="page"]') ??
    (window.matchMedia('(min-width: 1000px)').matches ? null : document.querySelector<HTMLElement>('.top-bar.account-open .me-button'));
  const onComputer = window.matchMedia('(min-width: 1000px)').matches;
  if (!bar || !openTab || !onComputer) {
    document.body.style.removeProperty('--top-bar-band');
    document.body.style.removeProperty('--top-bar-line');
  }
  // With no section open the phone's bar is its plain tone with its own lower line.
  if (bar && (!openTab || onComputer)) {
    bar.querySelector('.bar-cutout')?.remove();
    bar.style.removeProperty('border-bottom-color');
  }
  if (!bar || !openTab) return;
  const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  const barBox = bar.getBoundingClientRect(), tabBox = openTab.getBoundingClientRect();
  // On a computer the band is drawn across the window behind the bar; on the phone it is the bar's own background
  // (her, 8 Dec: "I hope you know that's for the phone too"), and the hole is as tall as the row of sections.
  const width = onComputer ? document.documentElement.clientWidth : barBox.width;
  const height = onComputer ? barBox.bottom : barBox.height;
  const top = onComputer ? TOP_BAR_CUTOUT_TOP * unit : tabBox.top - barBox.top - 2 * unit;
  const round = BAND_TAB_ROUNDING * unit, foot = BAND_TAB_FOOT * unit;
  const origin = onComputer ? 0 : barBox.left;
  const left = tabBox.left - origin + BAND_TAB_INSET * unit, right = tabBox.right - origin - BAND_TAB_INSET * unit;
  // The hole's edge at a given lower line: from right of the open section, over its top, to the left of it.
  const edge = (bottom: number) =>
    `H${right + foot}C${right + foot * 0.45} ${bottom} ${right} ${bottom - foot * 0.45} ${right} ${bottom - foot}V${top + round}` +
    `C${right} ${top + round * 0.45} ${right - round * 0.45} ${top} ${right - round} ${top}H${left + round}` +
    `C${left + round * 0.45} ${top} ${left} ${top + round * 0.45} ${left} ${top + round}V${bottom - foot}` +
    `C${left} ${bottom - foot * 0.45} ${left - foot * 0.45} ${bottom} ${left - foot} ${bottom}H0`;
  const band = `M0 0H${width}V${height}${edge(height)}Z`, line = `M${width} ${height - 0.5}${edge(height - 0.5)}`;
  if (onComputer) {
    const picture = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>` +
      `<path fill='rgba(255,255,255,0.05)' d='${band}'/><path fill='none' stroke='rgba(255,255,255,0.10)' d='${line}'/></svg>`;
    const image = `url("data:image/svg+xml,${encodeURIComponent(picture)}")`;
    document.body.style.setProperty('--top-bar-band', image);
    document.body.style.setProperty('--top-bar-line', 'none');
  } else {
    bar.style.borderBottomColor = 'transparent';
    const row = bar.querySelector<HTMLElement>('.main-nav');
    if (row?.contains(openTab)) drawCutoutInRow(bar, row, height, edge, left, right + foot);
    else drawCutout(bar, `0 0 ${width} ${height}`, height, band, line);
  }
}
// The phone's cutout is drawn in the page, over the page's own background (shell.css .bar-cutout): as a picture swapped on
// every movement an iPhone left it out for a moment each time (her, 29 Dec 10:19).
function drawCutout(home: HTMLElement, box: string, height: number, band: string, line: string): void {
  let cutout = Array.from(home.children).find((one): one is SVGSVGElement => one.matches('.bar-cutout'));
  if (!cutout) {
    home.insertAdjacentHTML('beforeend', '<svg class="bar-cutout" preserveAspectRatio="none" aria-hidden="true"><path/><path/></svg>');
    cutout = home.lastElementChild as SVGSVGElement;
  }
  cutout.setAttribute('viewBox', box);
  cutout.style.height = height + 'px';
  cutout.children[0].setAttribute('d', band);
  cutout.children[1].setAttribute('d', line);
}
// The open section's cutout lies in the row of sections, so the phone moves the two together: moved by the code it trailed
// behind the name while the row was swiped (her, 29 Dec 10:35). Over the row the bar has its plain tone.
function drawCutoutInRow(bar: HTMLElement, row: HTMLElement, height: number, edge: (bottom: number) => string, left: number, right: number): void {
  const barBox = bar.getBoundingClientRect(), rowBox = row.getBoundingClientRect();
  const above = rowBox.top - barBox.top, inRow = row.scrollLeft - (rowBox.left - barBox.left);
  bar.style.setProperty('--band-above', above + 'px');
  // Past both ends of the row too, for a phone that pulls the row further than it goes.
  const from = left - 2000, to = right + 2000;
  drawCutout(row, `${-inRow} ${above} ${row.clientWidth} ${height - above}`, height - above,
    `M${from} ${above}H${to}V${height}${edge(height)}H${from}Z`, `M${to} ${height - 0.5}${edge(height - 0.5)}H${from}`);
}
document.fonts?.ready.then(drawTopBarCutout);

window.addEventListener('resize', () => {
  drawTopBarCutout();
  const sections = document.querySelector<HTMLElement>('.main-nav');
  if (sections) fadeSections(sections);
  const app = document.getElementById('app');
  if (app) drawTabBands(app);
});
// A colour part of the way from one colour (#RRGGBB) to another.
function mixColours(from: string, to: string, part: number): string {
  const channel = (colour: string, at: number) => parseInt(colour.slice(at, at + 2), 16);
  return '#' + [1, 3, 5].map(at => Math.round(channel(from, at) * (1 - part) + channel(to, at) * part)
    .toString(16).padStart(2, '0')).join('');
}

function watchSidewaysEdges(app: HTMLElement): void {
  for (const row of Array.from(app.querySelectorAll<HTMLElement>(REWARD_ROWS))) {
    const update = () => {
      const scrolls = getComputedStyle(row).overflowX === 'auto' && row.scrollWidth > row.clientWidth + 1;
      row.classList.toggle('more-left', scrolls && row.scrollLeft > 1);
      row.classList.toggle('more-right', scrolls && row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
    };
    update();
    row.addEventListener('scroll', update, { passive: true });
  }
}

// A reward label grows with the tiles; when a word or a rank range (kept on one line) is wider
// than the rank column, every label of that list is written as much smaller as the widest needs,
// so a list keeps one size (Roxanne, 27 Nov: "the numbers are still tiny", "There is no way
// numbers don't fit in that width on the big monitor").
function fitRewardLabels(app: HTMLElement): void {
  const lists = new Set<HTMLElement>();
  for (const row of Array.from(app.querySelectorAll<HTMLElement>('.event-folds .reward-row'))) {
    if (row.parentElement) lists.add(row.parentElement);
  }
  for (const list of Array.from(lists)) {
    const every = Array.from(list.querySelectorAll<HTMLElement>(':scope > .reward-row > .reward-label'));
    every.forEach(label => { label.style.fontSize = ''; label.style.whiteSpace = ''; });
    // A rank of one to three digits keeps its size; ranges, points and words are written smaller until they fit
    // (Roxanne, 29 Nov: "When we have a rank, it's okay to have that font ... But when we have ranges and words, if we
    // write them at that size, it's gonna be a problem").
    // Each label on its own: a range stays on one line, written as much smaller as it needs, so "11-20" may be
    // smaller than "6-10" beside it (Roxanne, 29 Nov: "Make it small enough for that to fit 1 row. So it's fine if the
    // font for 1120, 2150 will be smaller than the one from 610").
    // Each label as big as its slot allows, up to 36% of a reward, so a short one fills the space of a reward and a
    // longer one comes out smaller (Roxanne, 29 Nov: "Can we set the width to make sure the label fits the tile space,
    // even though that is a different size for them?").
    const tile = parseFloat(getComputedStyle(list).getPropertyValue('--reward-tile'));
    const labels = every;
    for (const label of labels) {
      if (/\d\s*[-–]/.test(label.textContent ?? '')) label.style.whiteSpace = 'nowrap';
      // A computer's labels a little smaller beside their rewards than a phone's ("It is too big").
      const share = window.matchMedia('(min-width: 1000px)').matches ? 0.3 : 0.36;
      if (tile > 0) label.style.fontSize = (Math.round(tile * share * 2) / 2) + 'px';
      // Measured on the text itself: centred text that is too wide spills out on both sides, which scrollWidth misses.
      const room = () => label.clientWidth - parseFloat(getComputedStyle(label).paddingLeft) - parseFloat(getComputedStyle(label).paddingRight);
      const textWidth = () => { const range = document.createRange(); range.selectNodeContents(label); return range.getBoundingClientRect().width; };
      let size = parseFloat(getComputedStyle(label).fontSize);
      while (size > 8 && (label.scrollWidth > label.clientWidth + 0.5 || textWidth() > room() + 0.5)) {
        size -= 0.5;
        label.style.fontSize = size + 'px';
      }
    }
  }
  // A row of tabs inside a page that is wider than the panel (Winter Siege's six tiers, King of
  // Icefield's rankings) is written smaller until every tab shows, rather than cut off.
  for (const row of Array.from(app.querySelectorAll<HTMLElement>('.event-folds .info-tabs.rank-tabs'))) {
    const tabs = Array.from(row.querySelectorAll<HTMLElement>('.info-tab'));
    tabs.forEach(tab => { tab.style.fontSize = ''; tab.style.letterSpacing = ''; });
    let size = tabs.length ? parseFloat(getComputedStyle(tabs[0]).fontSize) : 0;
    while (size > 8 && row.scrollWidth > row.clientWidth + 0.5) {
      size -= 0.5;
      tabs.forEach(tab => { tab.style.fontSize = size + 'px'; tab.style.letterSpacing = '0.02em'; });
    }
  }
}

// Reward rows span the line under the panel's tabs: the label starts where the first tab starts and the rewards end
// where that line ends. The label is a seventh column as wide as a reward, so the width is shared by the label, six
// rewards, their gaps and room on each side for a row that scrolls (Roxanne, 29 Nov: "That will be considered a 7th
// label, and then I need that label and the gifts to start where ... the timeline starts. The rewards have to end when
// that line ends ... that space gets divided by 7 plus what you need left and right for the swapping when we have more
// than 6 gifts"). A page where no row holds six moves its rows half a reward to the right ("maybe going a full tile to
// the right when we have less than 6 is too much, so move them only half a tile").
function sizeLabelSlots(root: ParentNode): void {
  for (const page of Array.from(root.querySelectorAll<HTMLElement>('.event-folds'))) {
    if (!page.offsetParent) continue;
    const tabs = page.closest('.event-page')?.querySelector<HTMLElement>('.info-tabs:not(.rank-tabs)') ?? page;
    const line = tabs.getBoundingClientRect();
    const peek = parseFloat(getComputedStyle(page).getPropertyValue('--reward-shift')) || 16;
    // On a computer the row moves half a peek to the right, so it sits with the same space on both sides, the rewards
    // keeping their size (Roxanne, 29 Nov: "It's obvious that we have more space padding on the right than on the
    // left", "Gifts are set"); the phone stays as it is ("On the phone they were right").
    page.classList.toggle('balanced-row', window.matchMedia('(min-width: 1000px)').matches);
    const tile = (line.width - 2 * peek - 20) / 7;
    page.style.setProperty('--reward-tile', tile.toFixed(2) + 'px');
    page.style.setProperty('--line-width', line.width.toFixed(1) + 'px');
    const parents = new Set<HTMLElement>();
    for (const row of Array.from(page.querySelectorAll<HTMLElement>(REWARD_LINES))) if (row.parentElement) parents.add(row.parentElement);
    for (const parent of Array.from(parents)) {
      const box = parent.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(parent).paddingLeft) || 0;
      parent.style.setProperty('--line-offset', (line.left - box.left - inset).toFixed(1) + 'px');
    }
  }
}

const REWARD_LINES = '.reward-row:not(.day-chests .reward-row):not(.rate-lines .reward-row):not(.with-notes:not(.group-ranking) .reward-row), ' +
  '.reward-flat:not(.day-chests .reward-flat), .mission-row > .reward-items:not(.day-chests .reward-items):not(.rate-lines .reward-items)';
function placeRewardLines(root: ParentNode): void {
  for (const page of Array.from(root.querySelectorAll<HTMLElement>('.event-folds'))) {
    if (!page.offsetParent) continue;
    const six = Array.from(page.querySelectorAll<HTMLElement>(REWARD_LINES)).some(line => line.offsetParent
      && line.querySelectorAll('.reward-tile').length >= 6);
    page.classList.toggle('fewer-rewards', !six);
  }
}

// An event that has just opened shows its marked row: if the row is out of sight, the
// panel scrolls so it sits a third of the way down.
function scrollToMarkedRow(app: HTMLElement): void {
  const panel = app.querySelector<HTMLElement>('.event-page-body') ??
    app.querySelector<HTMLElement>('.day-panel');
  const marked = panel?.querySelector<HTMLElement>('.tree-row.picked') ?? panel?.querySelector<HTMLElement>('.tree-row.current');
  if (!panel || !marked) return;
  const panelBox = panel.getBoundingClientRect();
  const rowBox = marked.getBoundingClientRect();
  const visibleTop = Math.max(panelBox.top, 0);
  const visibleBottom = Math.min(panelBox.bottom, window.innerHeight);
  if (rowBox.top >= visibleTop && rowBox.bottom <= visibleBottom) return;
  const target = panel.scrollTop + (rowBox.top - panelBox.top) - panel.clientHeight / 3;
  if (panel.scrollHeight > panel.clientHeight) panel.scrollTop = Math.max(0, target);
  else window.scrollBy(0, rowBox.top - window.innerHeight / 3);
}

function drawPage(app: HTMLElement): void {
  // A guest who lands on a page that is not for guests (a link, or the page looked at last) goes to the section's
  // first page for guests, or to the calendar (Roxanne, 7 Dec: "hide them on the ui too for guests").
  if (seesAsGuest(person) && !guestMayOpen(view.openPage, view.openSubPage)) {
    if (guestMayOpen(view.openPage, '')) view.openSubPage = '';
    else { view.openPage = 'calendar'; view.openSubPage = ''; }
  }
  // Without the planning (under 100M power or furnace 30; her, 13 Dec) the same for the pages not shown to them.
  if (limitedView() && !limitedMayOpen(view.openPage, view.openSubPage)) {
    if (limitedMayOpen(view.openPage, '')) view.openSubPage = '';
    else { view.openPage = 'calendar'; view.openSubPage = ''; }
  }
  const range = viewRange();
  if (person) readGameDataOfMyAccounts();
  // The alliance of the account the player is on becomes "my alliance" once the game
  // has been read for it.
  if (person && !activeAllianceApplied && rowsOf('game_accounts')) {
    const active = myAccountRow();
    const allianceId = active ? allianceIdOfAccount(active) : null;
    if (!active || (gameReads.has(String(active.in_game_id ?? '')) && alliances.length > 0)) activeAllianceApplied = true;
    if (allianceId) view.myAllianceId = allianceId;
  }

  usePreviewSample();
  const onAccount = person ? myAccountRow() : null;
  // The alliance My alliance shows: the player's own, or the one an admin picked there.
  const myAlliance = alliances.find(one => one.id === (viewedAllianceId() ?? view.myAllianceId)) ?? null;
  const mainOfMine = myAlliance?.mainAllianceId ? alliances.find(one => one.id === myAlliance.mainAllianceId) ?? null : null;
  setHiddenSubPages(svsHiddenTabs());
  // The person's inbox: the notices of their own accounts; opened from the profile's menu, on any page.
  const mine = new Set(person ? allMyAccounts().filter(one => one.in_game_id).map(one => String(one.in_game_id)) : []);
  const notices = person ? ((rowsOf('player_inbox') ?? []) as unknown as NoticeRow[]).filter(row => mine.has(String(row.player_id))) : [];
  const inboxNew = notices.filter(row => !row.read_at).length;
  const inbox: InboxContext = { rows: notices, opponentOf: battleDate => svsOpponentOf(battleDate).state,
    nameOf: playerId => gameReads.get(playerId)?.name ?? '',
    reread: () => { void rereadTables('player_inbox').then(() => draw()); } };
  const bugs = bugData();
  const bar = bugReportPop(bugs) + (view.openPage === 'inbox' ? '' : inboxWindow(inbox)) + topBar({
    stateNumber: STATE_NUMBER,
    openPage: view.openPage,
    eventLabel: currentEventLabel(),
    // Signed in: the name and picture of the game account they are on, otherwise "Me".
    playerName: person ? (onAccount ? barAccountOf(onAccount).name : '') || 'Me' : null,
    playerPicture: onAccount ? barAccountOf(onAccount).avatar : null,
    accountMenu: person ? accountMenu(isAdmin(person), submissionsDot(), installOffered(), availabilityMenuItem(), inboxNew) : null,
    menuDot: submissionsDot() || availabilityDot() || inboxNew > 0,
    bugDot: bugReportsWaiting(bugs) > 0,
    eventTypeId: currentEventTypeId(),
    // Those who switch events get every planned event in the top bar, the ones not running now a little dim (Roxanne,
    // 10 Dec: "just add the 3 events on the top bar for them, but with a little dim when they're not displayed").
    eventChoices: switchesEvents(person)
      ? eventsInOrder().map((eventTypeId, index) => ({ eventTypeId, label: eventTypeShortName(eventTypeId), isCurrent: index === 0 }))
      : undefined,
    adminTab: comparesStates(person),
    isGuest: seesAsGuest(person),
    isLimited: limitedView(),
    allianceLogo: myAlliance ? allianceLogoOf(myAlliance.tag) || (mainOfMine ? allianceLogoOf(mainOfMine.tag) : '') : null
  });
  // The open section's colour goes on the page's root, so the band, the page and any
  // pop-up over it all take it.
  document.documentElement.dataset.section = view.openPage;
  // My alliance takes its alliance's own colour (Roxanne, 8 Dec: "my alliance will use the alliance logo and colours").
  const allianceColour = view.openPage === 'alliance' ? myAlliance?.accentColor ?? mainOfMine?.accentColor ?? '' : '';
  document.documentElement.dataset.event = view.openPage === 'event' ? currentEventTypeId() ?? '' : '';

  setPageColour(allianceColour);
  if (view.openPage === 'player') {
    if (!putPage(app, bar + `<main class="page" data-section="player">${playerPage({
      signedIn: person !== null, profile: profileOptions(), adding: addOptions(),
      leavePrompt: pendingLeave !== null
    })}</main>`)) return;
    // The player page has the colour of the account's alliance, evened to the sections'
    // lightness and strength: the 1458, the page's accent and its second colour all come
    // from it.
    const profile = app.querySelector<HTMLElement>('.pp');
    const allyColour = profile?.style.getPropertyValue('--ally').trim() ?? '';
    const evened = allyColour ? evenColour(allyColour) : '';
    if (profile && evened) profile.style.setProperty('--ally', evened);
    setPageColour(evened);
    fitPlayerPage();
    // Pictures change the widths the fitting goes by (the alliance badge), so it runs again
    // as each one arrives.
    for (const picture of Array.from(app.querySelectorAll<HTMLImageElement>('.pp .chief img'))) {
      if (!picture.complete) picture.addEventListener('load', () => fitPlayerPage(), { once: true });
    }
    return;
  }

  if (view.openPage !== 'calendar') {
    const subPage = openSubPageId();
    const built =
      view.openPage === 'inbox' ? inboxPage(inbox) :
      view.openPage === 'fortress' && subPage === 'phase' ? fortressBoardMarkup() :
      view.openPage === 'fortress' && subPage === 'season' ? fortressSeasonMarkup() :
      view.openPage === 'fortress' && subPage === 'leads' ? fortressLeadsMarkup() :
      view.openPage === 'fortress' && subPage === 'rewards' ? fortressRewardsMarkup() :
      view.openPage === 'state' && subPage === 'leaderboards' ? leaderboardsMarkup('state') :
      view.openPage === 'event' && subPage === 'side-by-side' && currentEventTypeId() === 'svs' ? leaderboardsMarkup('svs') :
      view.openPage === 'admin' && subPage === 'compare' && comparesStates(person) ? leaderboardsMarkup('compare') :
      view.openPage === 'state' && subPage === 'results'
        ? openPrepDate() ? prepPointsMarkup(openPrepDate()) :
          '<div class="state-results">' + svsHistorySection(workContext(), prepDatesNow()) + sunfireHistorySection(workContext()) + tyrantHistorySection(workContext()) + '</div>' :
      view.openPage === 'state' && subPage === 'map' ? workingPageMarkup('state', 'map') :
      view.openPage === 'state'
        ? '<div class="work-page state-overview">' + statePage({ alliances: alliancesStillHere(alliances), schedules,
            cardOf: alliance => allianceCard(workContext(), alliance, schedules) }) + '</div>' :
      // On a computer Times and Members are one page (Roxanne, 10 Dec: "4 columns on the left for the alliance cards and
      // the members on the right, each member 3 columns").
      view.openPage === 'alliance' && (subPage === 'times' || subPage === 'members') && onComputer()
        ? '<div class="alliance-merged">' + allianceOverviewPage(workContext(), allianceFamilyOf(viewedAllianceId()), schedules, cardTimesEditing()) +
          allianceMembersPage(workContext(), allianceFamilyOf(viewedAllianceId())) + '</div>' :
      view.openPage === 'alliance' && subPage === 'times'
        ? allianceOverviewPage(workContext(), allianceFamilyOf(viewedAllianceId()), schedules, cardTimesEditing()) :
      view.openPage === 'transfers' && subPage === 'timeline' ? predictionsMarkup() :
      view.openPage === 'transfers' && subPage === 'invites' ? invitesPage(invitesContext()) :
      view.openPage === 'transfers' && subPage === 'records' ? recordsPage(invitesContext()) :
      view.openPage === 'event' && subPage === 'preparation' && currentEventTypeId() === 'svs'
        ? prepPage(managesPreparation(person), prepStartDay(), todayNumber(), myTopTroopTier(), prepSource()) :
      view.openPage === 'event' && subPage === 'battle' && currentEventTypeId() === 'svs' ? svsBattleMarkup() :
      view.openPage === 'event' && subPage === 'battle-map' && currentEventTypeId() === 'svs' ? battlePageMarkup('map') :
      workingPageMarkup(view.openPage, subPage);
    // A state being typed on Admin > Compare keeps its box, text and caret through a drawing.
    const typing = document.activeElement instanceof HTMLInputElement && document.activeElement.matches('[data-compare-state]')
      ? { index: document.activeElement.dataset.compareState, value: document.activeElement.value,
          caret: document.activeElement.selectionStart ?? document.activeElement.value.length } : null;
    setViewerLeads(leadsViewer());
    if (!putPage(app, bar +
      `<main class="page" data-section="${view.openPage}">` +
      `${sectionNav(view.openPage, shownTab(view.openPage, subPage), pageControls(view.openPage, subPage), currentEventTypeId(),
        isAdmin(person), seesAsGuest(person), view.openPage === 'fortress' ? fortressTabLabels() : {}, limitedView())}` +
      `${built || pagePlan(view.openPage, subPage)}</main>`)) return;
    if (typing) {
      const box = Array.from(app.querySelectorAll<HTMLInputElement>(`[data-compare-state="${typing.index}"]`))
        .find(one => one.offsetParent !== null);
      if (box) { box.value = typing.value; box.focus(); box.setSelectionRange(typing.caret, typing.caret); }
    }
    layoutPredictions(app);
    if (view.openPage === 'transfers') afterInvitesDrawn(app);
    if (isOnLeaderboards()) placeFiltersPanel(app);
    placeTyrantRearmament();
    return;
  }

  // The year view has its own four events, so the filters do not apply to it.
  const filtersShown = view.calendarView !== 'year';
  if (!filtersShown) view.filtersOpen = false;
  if (!putPage(app, bar +
    `<main class="page" data-section="calendar">` +
      calendarToolbar({
        title: range.title, view: view.calendarView, todayInView: todayInView(range),
        todaySide: todayInView(range) ? null : todayNumber() < view.focusDay ? 'on-left' : 'on-right',
        showFilters: filtersShown, filtersOpen: view.filtersOpen
      }) +
      (view.filtersOpen ? filtersSheet({
        shownCategories: view.shownCategories,
        hiddenEvents: view.hiddenEvents,
        eventTypeIdsWithAllianceTimes: eventTypeIdsWithAllianceTimes()
      }) : '') +
      '<div class="calendar-layout">' +
        `<section class="calendar-panel glass ${view.calendarView}-mode">${calendarBody(range)}</section>` +
        `<div class="side-column">${sideColumn()}</div>` +
      '</div>' +
    '</main>')) return;

  placeFiltersPanel(app);
  fitNextTiles(app);
  const panel = app.querySelector<HTMLElement>('.calendar-panel');
  if (panel && view.calendarView !== 'year') {
    layoutBars(panel);
    shortenDayNames(panel);
    fitBarLabels(panel);
    sizeLanes(panel);
  }
}

// A page whose colour comes from its content rather than its section (the player page,
// from the alliance) sets it on the page's root; an empty colour leaves the section's.
function setPageColour(colour: string): void {
  const root = document.documentElement.style;
  if (!colour) {
    for (const name of ['--section', '--section-ink']) root.removeProperty(name);
    return;
  }
  root.setProperty('--section', colour);
  root.setProperty('--section-ink', '#1C2333');
}

// Today is in sight when the shown month (or week, or year) holds it. Grey days of the
// months either side do not count: Today is offered there, as it is in another month.
function todayInView(range: { from: number; to: number }): boolean {
  const today = todayNumber();
  if (view.calendarView === 'week') return range.from <= today && today <= range.to;
  const shown = yearAndMonthOf(view.focusDay);
  const now = yearAndMonthOf(today);
  return view.calendarView === 'year' ? shown.year === now.year : shown.year === now.year && shown.month === now.month;
}

// On a computer the filters open as a panel just under the Filters button.
function placeFiltersPanel(app: HTMLElement): void {
  const sheet = app.querySelector<HTMLElement>('.filters-sheet');
  const button = app.querySelector<HTMLElement>('.filters-button');
  if (!sheet || !button || !window.matchMedia('(min-width: 1000px)').matches) return;
  sheet.style.top = Math.round(button.getBoundingClientRect().bottom + 10) + 'px';
  // Under its button: its right edge on the button's, the calendar's right edge.
  sheet.style.right = Math.round(document.documentElement.clientWidth - button.getBoundingClientRect().right) + 'px';
}

// The event the Event section is named after: the one running now, or the next one.
// Only the three the state plans around count.
const PLANNED_EVENT_TYPE_IDS = ['svs', 'tyrant', 'hellfire'];

function currentEventLabel(): string {
  const eventTypeId = currentEventTypeId();
  return eventTypeId ? eventTypeShortName(eventTypeId) : PAGES[3].label;
}

function currentEventTypeId(): string | null {
  return currentEventRun()?.eventTypeId ?? null;
}

// The run the event section is about: the planned event running now, or the next one; for those who switch events,
// the run of the event they picked.
function currentEventRun(): Occurrence | null {
  const runs = plannedEventRuns();
  const viewed = switchesEvents(person) ? view.viewedEventTypeId : null;
  return (viewed ? runNowOrNext(runs.filter(one => one.eventTypeId === viewed)) : null) ?? runNowOrNext(runs);
}

// The highest troop tier of the person's accounts, from their game reads (0 until read): SvS Preparation counts training
// points with it.
function myTopTroopTier(): number {
  const mine = (rowsOf('game_accounts') ?? []).filter(one => one.owner_id === person?.userId);
  const tiers = mine.flatMap(one => Object.values(gameReads.get(String(one.in_game_id ?? ''))?.troops ?? {}).map(troop => Number((troop as { tier?: number })?.tier) || 0));
  return tiers.length ? Math.max(...tiers) : 0;
}

// SvS Preparation's saved rows for its week, the account the player is on, which answers unless another is picked on the
// page, and all the person's accounts for that pick (supabase/svs-prep.sql).
// After a save the tables are read again; the page draws again unless the player is typing.
function prepSource(): PrepSource {
  const prepDate = textFromDay(prepStartDay());
  const main = myAccountRow() ?? myGameAccounts()[0];
  // Names and pictures: the person's own accounts as the game said them, everyone else from the state's rosters, by in-game
  // ID (the accounts table has neither); the rosters are asked for the first time they are needed and the page draws again
  // when they are read.
  statePlayers();
  const known = (id: string) => {
    const entry = rosterEntries.get(id);
    const game = gameReads.get(id);
    if (!entry && !game) return null;
    return { name: String(game?.name || entry?.member.nick_name || ''), avatar: game?.avatar || (entry?.member.avatar_url ? String(entry.member.avatar_url) : null), tag: entry?.tag ?? '' };
  };
  const me = main?.in_game_id ? { id: String(main.in_game_id), name: accountNameOf(main),
    tag: alliances.find(one => one.id === allianceIdOfAccount(main))?.tag ?? known(String(main.in_game_id))?.tag ?? '' } : null;
  // Every account of the person that can answer here: the main, the alts and, on this page only, the farms (her, 24 Dec
  // 22:11: "prep is a new thing and they can apply because I say so"); those of this state, and one the rosters do not know.
  const accounts = allMyAccounts().filter(one => one.in_game_id).map(one => {
    const id = String(one.in_game_id);
    return { id, name: accountNameOf(one), tag: alliances.find(alliance => alliance.id === allianceIdOfAccount(one))?.tag ?? known(id)?.tag ?? '',
      kind: String(one.kind ?? ''), state: rosterEntries.get(id)?.state ?? null };
  }).filter(one => one.state === null || one.state === Number(STATE_NUMBER));
  const ofWeek = (table: string) => (rowsOf(table) ?? []).filter(row => String(row.prep_date) === prepDate);
  return {
    prepDate, me, known, accounts, state: STATE_NUMBER, ready: rowsOf('svs_prep_applications') !== null && rowsOf('game_accounts') !== null,
    settings: (ofWeek('svs_prep_settings')[0] ?? null) as unknown as PrepSettingsRow | null,
    applications: ofWeek('svs_prep_applications') as unknown as PrepApplicationRow[],
    confirmed: ofWeek('svs_prep_confirmed') as unknown as PrepConfirmedRow[],
    rejected: ofWeek('svs_prep_rejected') as unknown as PrepRejectedRow[],
    // An account's own highest troop tier, as the game said it: what its training starts from (her, 25 Dec 19:08: "you
    // already know what troop types the account has. That's the default").
    tier: (id: string) => Math.max(0, ...Object.values(gameReads.get(id)?.troops ?? {}).map(troop => Number((troop as { tier?: number })?.tier) || 0)),
    saved: () => {
      void rereadTables('svs_prep_settings', 'svs_prep_applications', 'svs_prep_confirmed', 'svs_prep_rejected', 'player_inbox').then(() => {
        if (!(document.activeElement instanceof HTMLElement && document.activeElement.closest('.sp-forms'))) draw();
      });
    }
  };
}

// SvS's tabs for players (her, 27 Dec 02:03: "Only prep since the prep page is active and until the opponent is set,
// once the opponent is set we get the side by side"): Side by side opens by itself once this SvS's opponent state is set,
// whether its preparation has started or not. Battle and Rules open while the attendance is asked (shell.ts; her, 28 Dec
// 04:16). Admins keep every tab (16 Dec: "Admins can do everything on the site").
function svsHiddenTabs(): string[] {
  if (currentEventTypeId() !== 'svs' || !person || isAdmin(person)) return [];
  const start = prepStartDay(), now = nowMinute();
  const drawn = runsBetween(start - 1, start + 7).some(one => one.eventTypeId === 'svs-matchmaking' && one.startMinute <= now);
  const run = drawn ? lastSvsRun() : null;
  return run && svsOpponentOf(run).state ? [] : ['side-by-side'];
}

// SvS Preparation's Monday: the preparation running now, or the next.
function prepStartDay(): number {
  const now = nowMinute();
  const run = runsBetween(todayNumber() - 7, todayNumber() + 60).filter(one => one.eventTypeId === 'svs-prep' && one.endMinute > now)
    .sort((left, right) => left.startMinute - right.startMinute)[0];
  return run ? run.startDay : todayNumber();
}

// The run running now, or else the next to start.
function runNowOrNext(runs: Occurrence[]): Occurrence | null {
  const now = nowMinute();
  return runs.find(one => one.startMinute <= now && one.endMinute > now) ?? runs.find(one => one.startMinute > now) ?? null;
}

// The planned events in the order they come: each one's run now or next, the current event first. The top bar shows
// them in this order to those who switch events.
function eventsInOrder(): string[] {
  const runs = plannedEventRuns();
  return PLANNED_EVENT_TYPE_IDS
    .map(id => runNowOrNext(runs.filter(one => one.eventTypeId === id)))
    .filter((run): run is Occurrence => run !== null)
    .sort((left, right) => left.startMinute - right.startMinute)
    .map(run => run.eventTypeId);
}

// The planned events' runs around today, in time order. SvS is kept as its parts (matchmaking, preparation, battle,
// triage): each SvS counts as one run, from its first part's start to its last part's end, under the name svs
// (Roxanne, 28 Nov: "why the hell do I have Tyrant on the top when the next one is SVS?").
function plannedEventRuns(): Occurrence[] {
  const today = todayNumber();
  const nearby = runsBetween(today - 30, today + 200);
  const wholeOf = (one: Occurrence) => partOfByEventTypeId.get(one.eventTypeId) ?? one.eventTypeId;
  const parts = nearby.filter(one => wholeOf(one) !== one.eventTypeId && PLANNED_EVENT_TYPE_IDS.includes(wholeOf(one)))
    .sort((left, right) => left.startMinute - right.startMinute);
  const wholes: Occurrence[] = [];
  for (const part of parts) {
    const last = wholes[wholes.length - 1];
    // A part starting within a week of the run before it belongs to the same run.
    if (last && last.eventTypeId === wholeOf(part) && part.startMinute <= last.endMinute + 7 * 1440) {
      last.endMinute = Math.max(last.endMinute, part.endMinute);
      last.endDay = Math.max(last.endDay, part.endDay);
    } else wholes.push({ ...part, eventTypeId: wholeOf(part) });
  }
  return nearby.filter(one => PLANNED_EVENT_TYPE_IDS.includes(one.eventTypeId)).concat(wholes)
    .sort((left, right) => left.startMinute - right.startMinute);
}

// Opens an event in the section, keeping the tab open when the event has it.
function showEvent(eventTypeId: string | null): void {
  view.viewedEventTypeId = eventTypeId;
  view.editing = null;
  const page = pageById('event');
  if (page && !shownSubPages(page, currentEventTypeId(), isAdmin(person), seesAsGuest(person), limitedView()).some(sub => sub.id === view.openSubPage)) {
    view.openSubPage = '';
  }
}

function eventTypeIdsWithAllianceTimes(): Set<string> {
  const ids = new Set<string>();
  for (const schedule of schedules) {
    if (schedule.allianceIds) ids.add(schedule.eventTypeId);
  }
  return ids;
}

// Moving a month, a week or a year at a time, depending on the view.
function step(direction: number): void {
  // Today goes back to today and picks it, closing any open event, as the old app did.
  // On a phone it does not slide the day's panel up; the calendar stays in view.
  if (direction === 0) {
    view.focusDay = todayNumber();
    view.chosenDay = todayNumber();
    view.openEventKey = null;
    view.pickedRowKey = null;
    view.openedFromDay = null;
    view.pickedYearRun = null;
    startAtTop.panel = true;
    return;
  }
  if (view.calendarView === 'week') {
    view.focusDay = startOfWeek(view.focusDay) + direction * 7;
    return;
  }
  const { year, month } = yearAndMonthOf(view.focusDay);
  if (view.calendarView === 'year') {
    view.focusDay = startOfMonth(year + direction, month);
    return;
  }
  const moved = new Date(Date.UTC(year, month + direction, 1));
  view.focusDay = startOfMonth(moved.getUTCFullYear(), moved.getUTCMonth());
}

// Edit under a profile's alliance opens its panel, More shows the rest, one tap on an alliance saves it; a tap beside the
// panel closes it and nothing else.
function allianceSettingClick(target: HTMLElement): boolean {
  const opener = target.closest<HTMLElement>('[data-set-alliance-open]');
  if (opener) {
    const id = opener.dataset.setAllianceOpen as string;
    settingAlliance = settingAlliance?.id === id ? null : { id, open: 'main', saving: false };
    draw();
    return true;
  }
  if (!settingAlliance) return false;
  if (target.closest('[data-set-alliance-more]')) { settingAlliance.open = 'all'; draw(); return true; }
  const tile = target.closest<HTMLElement>('[data-set-alliance]');
  if (tile) {
    const [id, tag] = (tile.dataset.setAlliance as string).split('|');
    if (settingAlliance.saving) return true;
    if (tile.classList.contains('picked')) { settingAlliance = null; draw(); return true; }
    settingAlliance.saving = true;
    draw();
    void setPlayerAlliance(id, tag).then(async () => {
      for (const row of await readPlayerAlliances([id])) playerAlliances.set(id, row);
      const active = myAccountRow();
      const allianceId = active && String(active.in_game_id ?? '') === id ? allianceIdOfAccount(active) : null;
      if (allianceId) view.myAllianceId = allianceId;
      settingAlliance = null;
      draw();
    }).catch(problem => {
      if (settingAlliance) settingAlliance.saving = false;
      draw();
      showPlayerNote('set-alliance', problem instanceof Error ? problem.message : String(problem));
    });
    return true;
  }
  if (target.closest('.set-alliance-panel')) return true;
  settingAlliance = null;
  draw();
  return true;
}

function handleClicks(event: MouseEvent): void {
  const target = event.target as HTMLElement | null;
  if (!target) return;
  // A player's picture or name opens their profile; a tap beside it (or dragging it down on a phone) closes it.
  const opener = target.closest<HTMLElement>('[data-open-profile]');
  if (opener) {
    try { shownProfile = JSON.parse(opener.dataset.openProfile ?? '') as ProfilePlayer; } catch { shownProfile = null; }
    draw();
    return;
  }
  if (allianceSettingClick(target)) return;
  if (shownProfile && target.closest('[data-profile-close]') && !target.closest('.sheet')) {
    shownProfile = null;
    draw();
    return;
  }
  // Add player's panel and Add alliance's list close with a click anywhere outside them (her, 16 Dec 13:04); the click
  // still does what it was on.
  if (workChoices.get('tyrant-add-player') === 'yes' && !target.closest('.add-panel, [data-tyrant="addplayer"]')) { closeAddPlayer(); draw(); }
  if (workChoices.get('tyrant-adding') === 'yes' && !target.closest('[data-tyrant-new-alliance], [data-tyrant="adding"]')) {
    workChoices.set('tyrant-adding', ''); draw(); }
  if (nicknameClick(target)) return;
  if (answerWhichAccount(target)) return;
  if (!target.closest('.availability-question [data-player-search]') && handleAvailabilityClick(target)) return;
  if (answerForClick(target)) return;
  if (target.closest('[data-bug^="thread"]')) closeInbox();
  if (bugReportClick(target, openPageWords, () => { const on = person ? myAccountRow() : null; return { name: (on ? barAccountOf(on).name : '') || 'Me', player: on?.in_game_id ? String(on.in_game_id) : '' }; },
    bugData, () => { void rereadTables('bug_reports', 'bug_report_messages').then(() => draw()); })) { draw(); return; }
  if (inboxClick(target)) return;
  if (prepClick(target)) { draw(); return; }
  if (battleClick(target)) return;
  if (fortPlansClick(target)) return;
  if (fortPhaseEdit.click(target)) return;
  const picked = handlePlayerSearchClick(target);
  if (picked === ANSWER_FOR_SEARCH) { answerForPicked(); return; }
  if (picked === TYRANT_ADD_SEARCH) return;
  if (picked) { battlePicked(picked); return; }
  if (handleTimesTap(target)) return;
  if (handleCardTimesTap(target)) return;
  // Another member row on a Foundry result being edited, without redrawing what is typed.
  const addMember = target.closest<HTMLElement>('[data-result-add-member]');
  if (addMember) {
    const list = addMember.closest('.fb-members')?.querySelector('.fb-member-list');
    const legion = addMember.closest('form')?.querySelector<HTMLInputElement>('input[name="detail_legion"]')?.value ?? '1';
    list?.insertAdjacentHTML('beforeend', foundryMemberRow(legion, list.children.length));
    return;
  }
  // A Foundry result's Victory or Defeat, picked in place without redrawing what is typed.
  // Foundry: is our KO MVP also the battle's MVP? The gold label on his picture follows the check.
  const battleCheck = target.closest<HTMLElement>('[data-result-battle-mvp]');
  if (battleCheck) {
    const isOn = !battleCheck.classList.contains('on');
    battleCheck.classList.toggle('on', isOn);
    battleCheck.setAttribute('aria-pressed', String(isOn));
    const hidden = battleCheck.querySelector<HTMLInputElement>('input[name="detail_ko_battle_mvp"]');
    if (hidden) hidden.value = isOn ? 'yes' : '';
    const label = battleCheck.closest('.fb-mvp')?.querySelector<HTMLElement>('.fb-battle-mvp');
    if (label) label.hidden = !isOn;
    return;
  }
  const outcomePick = target.closest<HTMLElement>('[data-result-outcome]');
  if (outcomePick) {
    const banner = outcomePick.closest('.fb');
    const outcome = outcomePick.dataset.resultOutcome as string;
    const hidden = outcomePick.closest('.fb-outcome')?.querySelector<HTMLInputElement>('input[name="outcome"]');
    if (hidden) hidden.value = outcome;
    for (const one of Array.from(outcomePick.parentElement?.querySelectorAll('.pick-word') ?? [])) {
      one.classList.toggle('on', one === outcomePick);
    }
    banner?.classList.toggle('won', outcome === 'win');
    banner?.classList.toggle('lost', outcome === 'loss');
    return;
  }

  // Transfers · Invites and Records handle their own taps; leaving Invites with changes
  // not saved asks first.
  const transfersPage = view.openPage === 'transfers' ? view.openSubPage || 'timeline' : '';
  if (transfersPage === 'invites' || transfersPage === 'records') {
    const leaving = target.closest<HTMLElement>('[data-page], [data-sub-page], [data-sign-out]');
    if (leaving && transfersPage === 'invites' && !leaving.closest('.leave-prompt, .inv')) {
      const page = leaving.dataset.page;
      const sub = leaving.dataset.subPage;
      const mayGo = invitesMayLeave(() => {
        if (page) openSection(page); else if (sub) view.openSubPage = sub;
        startAtTop.wholePage = true;
        draw();
      });
      if (!mayGo) { draw(); return; }
    }
    if (handleInvitesClick(target, invitesContext(), transfersPage)) return;
  }

  // A pick shown as words, and a switch, in a form: they set the form's hidden value in
  // place, without drawing the page again (what is typed in the form stays).
  const pickWord = target.closest<HTMLElement>('[data-pick]');
  if (pickWord) {
    const field = pickWord.closest('.work-field');
    const input = field?.querySelector<HTMLInputElement>('input[type="hidden"]');
    if (field && input) {
      input.value = pickWord.dataset.pick ?? '';
      Array.from(field.querySelectorAll<HTMLElement>('[data-pick]')).forEach(one => {
        const isPicked = one === pickWord;
        one.classList.toggle('on', isPicked);
        one.setAttribute('aria-pressed', String(isPicked));
      });
      field.closest('form')?.querySelector<HTMLElement>('[data-form-message]')?.replaceChildren();
    }
    return;
  }
  const switchButton = target.closest<HTMLElement>('[data-switch]');
  if (switchButton) {
    const input = switchButton.closest('.work-field')?.querySelector<HTMLInputElement>('input[type="hidden"]');
    if (input) {
      const isOn = input.value !== 'on';
      input.value = isOn ? 'on' : '';
      switchButton.classList.toggle('on', isOn);
      switchButton.setAttribute('aria-pressed', String(isOn));
    }
    return;
  }

  // The menu under the player's name opens and closes in place; a tap anywhere else
  // while it is open only closes it.
  const menuButton = target.closest<HTMLElement>('[data-account-menu]');
  const openMenu = document.querySelector<HTMLElement>('.account-menu-wrap.open');
  if (menuButton) {
    setAccountMenu(!openMenu);
    return;
  }
  if (openMenu && !target.closest('.account-menu')) {
    setAccountMenu(false);
    return;
  }
  if (target.closest('[data-install-app]')) {
    setAccountMenu(false);
    installApp();
    return;
  }
  if (target.closest('[data-svs-availability]')) {
    setAccountMenu(false);
    openAvailabilityAsk();
    return;
  }

  // Leaving the player's page with changes not saved asks first, then goes on.
  const leavingButton = target.closest<HTMLElement>('[data-page], [data-sign-out]');
  if (leavingButton && view.openPage === 'player' && !leavingButton.closest('.leave-prompt')) {
    const withChanges = PLAYER_PARTS.filter(partHasChanges);
    if (withChanges.length > 0) {
      // The page is redrawn for the question, so where the player was going is kept
      // as data rather than as the button they tapped.
      const page = leavingButton.dataset.page;
      leaveParts(withChanges, () => {
        if (page) {
          openSection(page);
          startAtTop.wholePage = true;
          draw();
        } else {
          void signOut().then(signedOut);
        }
      });
      return;
    }
  }
  if (target.closest('[data-sign-out]')) {
    void signOut().then(signedOut);
    return;
  }
  if (handlePlayerPicks(target)) return;

  // A name or an ID copied with a tap; it shows in the accent colour for a moment.
  const copyButton = target.closest<HTMLElement>('[data-copy-text]');
  if (copyButton) {
    void navigator.clipboard?.writeText(copyButton.dataset.copyText ?? '').catch(() => undefined);
    copyButton.classList.add('copied');
    window.setTimeout(() => copyButton.classList.remove('copied'), 1200);
    return;
  }

  // A fort reward's name comes up under its picture on a tap, and goes on the next tap anywhere (fortress.css).
  const namedReward = target.closest<HTMLElement>('.fort-spot:not(.editable), .reward-matrix th:not(.alliance-column)');
  for (const shown of Array.from(document.querySelectorAll<HTMLElement>('.show-name'))) {
    if (shown !== namedReward) shown.classList.remove('show-name');
  }
  if (namedReward) {
    namedReward.classList.toggle('show-name');
    return;
  }

  const myAllianceButton = target.closest<HTMLElement>('[data-my-alliance]');
  if (myAllianceButton) {
    const id = myAllianceButton.dataset.myAlliance as string;
    view.myAllianceId = view.myAllianceId === id ? null : id;
    draw();
    return;
  }

  const submissionSection = target.closest<HTMLElement>('[data-sub-section]');
  if (submissionSection) {
    openSubmissionTab = submissionSection.dataset.subSection as SubmissionStatus;
    view.openSubmission = '';
    draw();
    return;
  }
  const unlockAnswer = target.closest<HTMLElement>('[data-unlock-answer]');
  if (unlockAnswer) {
    const [id, answer] = (unlockAnswer.dataset.unlockAnswer as string).split('|');
    answerUnlock(id, answer === 'approved' ? 'approved' : 'declined');
    return;
  }
  const submissionButton = target.closest<HTMLElement>('[data-open-submission]');
  if (submissionButton) {
    view.openSubmission = submissionButton.dataset.openSubmission as string;
    startAtTop.wholePage = true;
    draw();
    return;
  }
  const approveSubmissionButton = target.closest<HTMLElement>('[data-approve-submission]');
  if (approveSubmissionButton) {
    approveSubmissionButton.setAttribute('disabled', '');
    void approveSubmission(approveSubmissionButton.dataset.approveSubmission as string)
      .then(() => { view.openSubmission = ''; draw(); })
      .catch(error => {
        approveSubmissionButton.removeAttribute('disabled');
        const message = document.querySelector('[data-submission-message]');
        if (message) message.textContent = `Not saved: ${(error as Error).message}`;
      });
    return;
  }
  const rejectButton = target.closest<HTMLElement>('[data-reject-submission]');
  if (rejectButton && person) {
    const signedIn = person;
    rejectButton.setAttribute('disabled', '');
    void saveRow('result_submissions', { id: Number(rejectButton.dataset.rejectSubmission), status: 'rejected',
      resolved_by: signedIn.userId, resolved_at: new Date().toISOString() })
      .then(async () => { view.openSubmission = ''; await rereadTables('result_submissions'); draw(); })
      .catch(() => rejectButton.removeAttribute('disabled'));
    return;
  }
  // The State Hub logo on a page opened from the menu under the name: back to where the person was, as the phone's back.
  if (target.closest('[data-go-back]')) {
    if (placeIndex > 0) history.back(); else { openSection('calendar'); startAtTop.wholePage = true; draw(); }
    return;
  }
  const pageButton = target.closest<HTMLElement>('[data-page]');
  if (pageButton) {
    // "Profile" shows the account the player is on, whatever was open before.
    if (pageButton.dataset.page === 'player') { openListed = null; lookUp = { kind: 'none' }; dropDraft('listed'); playerEditing.delete('listed'); }
    openSection(pageButton.dataset.page as string);
    // One of the events in the top bar: the current one follows the calendar again, another stays picked.
    if (pageButton.dataset.eventPick !== undefined) showEvent(pageButton.dataset.eventPick || null);
    view.filtersOpen = false;
    view.resultHistory = '';
    view.openSubmission = '';
    // Opening Submissions clears the member's red dot at once.
    if (view.openPage === 'submissions') markSubmissionsSeen();
    startAtTop.wholePage = true;
    draw();
    // "Check history" goes to its part of the page.
    const part = pageButton.dataset.scrollTo ? document.getElementById(pageButton.dataset.scrollTo) : null;
    part?.scrollIntoView({ block: 'start' });
    return;
  }

  // Frostdragon Tyrant's Roster: adding an alliance, and picking people for one.
  if (workChoices.get('tyrant-tag-open') && !target.closest('.tr-tag-at')) { workChoices.set('tyrant-tag-open', ''); draw(); }
  const tyrantNew = target.closest<HTMLElement>('[data-tyrant-new-alliance]');
  const tyrantAction = target.closest<HTMLElement>('[data-tyrant]')?.dataset.tyrant;
  if (tyrantNew || tyrantAction) {
    void changeTyrantRoster(tyrantNew ? 'alliance|' + tyrantNew.dataset.tyrantNewAlliance : tyrantAction ?? '');
    return;
  }
  const battleSideButton = target.closest<HTMLElement>('[data-battle-side]');
  if (battleSideButton) {
    const side = battleSideButton.dataset.battleSide ?? 'attendance';
    workChoices.set('svs-battle-side', side);
    draw();
    return;
  }
  const predictionFilterButton = target.closest<HTMLElement>('[data-prediction-filter]');
  if (predictionFilterButton) {
    const [name, value] = (predictionFilterButton.dataset.predictionFilter as string).split('|');
    if (name === 'follows') {
      // One of the two always stays on: turning the last one off would leave the
      // page with nothing to show.
      if (value === 'svs' && (!view.predictionShowsSvs || view.predictionShowsSunfire)) {
        view.predictionShowsSvs = !view.predictionShowsSvs;
      }
      if (value === 'sunfire' && (!view.predictionShowsSunfire || view.predictionShowsSvs)) {
        view.predictionShowsSunfire = !view.predictionShowsSunfire;
      }
      // The dates on screen change with the filter, so it starts again at the
      // first transfer of that kind from today.
      const todayText = textFromDay(todayNumber());
      const dates = datesInFilter();
      view.predictionFirstDate = dates.find(date => date >= todayText) ?? dates[0] ?? '';
      void openPredictionDates();
      return;
    }
    if (name === 'scope') view.predictionScope = view.predictionScope === 'mine' ? 'all' : 'mine';
    // The switch is named for the subgroups, so on means they are shown.
    if (name === 'rows') view.predictionMergesGroups = !view.predictionMergesGroups;
    draw();
    return;
  }

  const brushButton = target.closest<HTMLElement>('[data-fort-brush]');
  if (brushButton) {
    view.fortressBrush = view.fortressBrush === brushButton.dataset.fortBrush ? '' : brushButton.dataset.fortBrush as string;
    draw();
    return;
  }
  const fortAdd = target.closest<HTMLElement>('[data-fort-add]');
  if (fortAdd) {
    if (fortAdd.dataset.fortAdd === 'add') {
      const tag = document.querySelector<HTMLInputElement>('.fort-add-tag')?.value.trim() ?? '';
      if (view.fortressOpenPlace) void giveFortToNewAlliance(view.fortressOpenPlace, tag);
      return;
    }
    view.fortAddingAlliance = fortAdd.dataset.fortAdd === 'open';
    draw();
    document.querySelector<HTMLInputElement>('.fort-add-tag')?.focus();
    return;
  }
  const chooseButton = target.closest<HTMLElement>('[data-fort-choose]');
  if (chooseButton && view.fortressOpenPlace) {
    const choice = chooseButton.dataset.fortChoose as string;
    const placeText = view.fortressOpenPlace;
    // An alliance picked closes the card; who the reward is for keeps it open.
    if (choice.startsWith('holder|')) { view.fortressOpenPlace = ''; view.fortAddingAlliance = false; }
    saveFortChoice(placeText, choice);
    return;
  }
  // A tag picked under Add alliance's box gets its card.
  const leadsMatch = target.closest<HTMLElement>('[data-leads-match]');
  if (leadsMatch) { addLeadsAlliance(leadsMatch.dataset.leadsMatch as string); return; }
  const leadsButton = target.closest<HTMLElement>('[data-leads]');
  if (leadsButton) { void leadsAction(leadsButton.dataset.leads as string); return; }
  // An alliance moved up or down in the Fort and SH totals: the order is kept with the open plan.
  const orderButton = target.closest<HTMLElement>('[data-fort-order]');
  if (orderButton) {
    const open = openFortDraft();
    const [allianceId, step] = (orderButton.dataset.fortOrder as string).split('|');
    const shown = Array.from(orderButton.closest('table')?.querySelectorAll<HTMLElement>('tr[data-order-alliance]') ?? [])
      .map(row => row.dataset.orderAlliance as string);
    // The alliances only in the other table keep their place after these.
    const kept = (open?.places.order ?? '').split(',').filter(id => id && !shown.includes(id));
    const at = shown.indexOf(allianceId), to = at + Number(step);
    if (open && at >= 0 && to >= 0 && to < shown.length) {
      [shown[at], shown[to]] = [shown[to], shown[at]];
      open.places = { ...resolvedPlaces(open), order: [...shown, ...kept].join(',') };
      setFortDraftPlaces(open.id, open.places).catch(fortPlansProblem);
      draw();
    }
    return;
  }
  // More and its search open and type in place; they are not a tap on the card.
  if (target.closest('.fort-more summary, .fort-more-search, .fort-add-alliance')) return;
  const fortTap = target.closest<HTMLElement>('[data-fort-tap]');
  if (fortTap) {
    const placeText = fortTap.dataset.fortTap as string;
    // A draft being edited picks with dropdowns (her pick, 7 Dec); the older editing keeps its own style.
    const dropdowns = fortPlans.planning || isOnFortressPhase();
    if (view.fortressPickStyle === 'paint' && !dropdowns) {
      if (view.fortressBrush) saveFortChoice(placeText, view.fortressBrush);
    } else {
      view.fortressOpenPlace = view.fortressOpenPlace === placeText ? '' : placeText;
      view.fortAddingAlliance = false;
      draw();
    }
    return;
  }
  const rankOpen = target.closest<HTMLElement>('[data-rank-open]');
  if (rankOpen) {
    const rank = Number(rankOpen.dataset.rankOpen);
    view.fortressRankOpen = view.fortressRankOpen === rank ? null : rank;
    draw();
    return;
  }
  if (target.closest('[data-fortress-edit]')) {
    view.fortressEditing = !view.fortressEditing;
    view.editing = null;
    draw();
    return;
  }
  const fortressStep = target.closest<HTMLElement>('[data-fortress-step]');
  if (fortressStep) {
    stepFortressPhases(Number(fortressStep.dataset.fortressStep));
    view.editing = null;
    draw();
    return;
  }
  // Back to the season being played.
  if (target.closest('[data-fortress-season-now]')) {
    view.fortressBattleDay = null;
    view.editing = null;
    draw();
    return;
  }
  // A phase in the Season table opens it on the Phase page.
  const phaseHeading = target.closest<HTMLElement>('[data-fortress-phase-day]');
  if (phaseHeading) {
    const battleDay = Number(phaseHeading.dataset.fortressPhaseDay);
    view.fortressBattleDay = battleDay === playedFortBattleDay() ? null : battleDay;
    view.openSubPage = 'phase';
    startAtTop.wholePage = true;
    draw();
    return;
  }
  // My alliance › Results: a result opens its event's history; Back (an empty value) returns to the latest results.
  // A tap on a button, link or field inside a card does its own thing instead.
  // State > Results > an SvS's preparation: a day, a list, whose, and the switches.
  const prepChoice = target.closest<HTMLElement>('[data-prep-page]');
  if (prepChoice) {
    const [name, value] = String(prepChoice.dataset.prepPage).split(':');
    // The days on top pick for the players and the alliances together.
    for (const one of name === 'both' ? ['day', 'alliances-day'] : [name]) workChoices.set('prep-page-' + one, value);
    if (name !== 'all') workChoices.delete('prep-page-all');
    draw();
    return;
  }
  const historyOpener = target.closest<HTMLElement>('[data-result-history]');
  if (historyOpener && (historyOpener.tagName === 'BUTTON' || !target.closest('button, a, summary, input, select, label, textarea'))) {
    view.resultHistory = historyOpener.dataset.resultHistory ?? '';
    startAtTop.wholePage = true;
    draw();
    return;
  }
  const subPageButton = target.closest<HTMLElement>('[data-sub-page]');
  if (subPageButton) {
    view.openSubPage = subPageButton.dataset.subPage as string;
    view.filtersOpen = false;
    view.resultHistory = '';
    startAtTop.wholePage = true;
    draw();
    return;
  }

  const stepButton = target.closest<HTMLElement>('[data-step]');
  if (stepButton) {
    // Today on a phone (owner, 25 Nov): from the top, the page glides down to this week,
    // the Next up tiles shrinking away and the calendar's top holding, so it is plain
    // where the calendar went.
    if (Number(stepButton.dataset.step) === 0 && window.innerWidth < 1000) glideToToday = true;
    step(Number(stepButton.dataset.step));
    startAtTop.calendar = true;
    draw();
    return;
  }

  // Only the view buttons: the toolbar itself carries data-view too, for its own look.
  const viewButton = target.closest<HTMLElement>('button[data-view]');
  if (viewButton) {
    const nextView = viewButton.dataset.view as CalendarView;
    // From the week to the month: the month opens at its top and moves down to this week (owner, 25 Nov).
    glideToToday = view.calendarView === 'week' && nextView === 'month';
    view.calendarView = nextView;
    startAtTop.calendar = true;
    draw();
    return;
  }

  const timeButton = target.closest<HTMLElement>('[data-time-mode]');
  if (timeButton) {
    setTimeMode(timeButton.dataset.timeMode as TimeMode);
    draw();
    return;
  }

  const countButton = target.closest<HTMLElement>('[data-lb-count]');
  if (countButton) {
    boardFilter().count = Number(countButton.dataset.lbCount) || 20;
    draw();
    return;
  }
  // In the leaderboards' list a name shows or hides its board, on the phone and the computer alike; the tap that ends
  // a drag does not count.
  // Admin > Compare's Refresh: the same pair read again, for everyone.
  if (target.closest('[data-compare-refresh]')) {
    const pair = [comparison?.row?.left_state, comparison?.row?.right_state].map(one => one ? Number(one) : null);
    askForComparison(pair[0], pair[1]);
    draw();
    return;
  }
  const boardName = target.closest<HTMLElement>('[data-lb-board]');
  if (boardName) {
    if (boardDragActive()) return;
    const key = boardName.dataset.lbBoard as string;
    const hidden = boardFilter().hidden;
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    draw();
    return;
  }
  const moveButton = target.closest<HTMLElement>('[data-lb-move]');
  if (moveButton) {
    const [key, direction] = (moveButton.dataset.lbMove as string).split('|');
    moveLeaderboard(key, direction);
    draw();
    return;
  }

  if (target.closest('[data-filters-open]')) {
    view.filtersOpen = !view.filtersOpen;
    draw();
    return;
  }

  if (target.closest('[data-filters-close]')) {
    view.filtersOpen = false;
    draw();
    return;
  }

  const eventButton = target.closest<HTMLElement>('[data-filter-event]');
  if (eventButton) {
    const key = eventButton.dataset.filterEvent as string;
    if (view.hiddenEvents.has(key)) view.hiddenEvents.delete(key);
    else view.hiddenEvents.add(key);
    draw();
    return;
  }

  const chipButton = target.closest<HTMLElement>('[data-category]');
  if (chipButton) {
    const category = chipButton.dataset.category as string;
    if (view.shownCategories.has(category)) view.shownCategories.delete(category);
    else view.shownCategories.add(category);
    draw();
    return;
  }

  const monthButton = target.closest<HTMLElement>('[data-open-month]');
  if (monthButton) {
    view.focusDay = dayFromText(monthButton.dataset.openMonth as string);
    view.calendarView = 'month';
    startAtTop.calendar = true;
    draw();
    return;
  }

  const runButton = target.closest<HTMLElement>('[data-year-run]');
  if (runButton) {
    const name = runButton.dataset.yearRun as string;
    view.pickedYearRun = view.pickedYearRun === name ? null : name;
    // On a phone the overview is in the panel that slides up, so a tap opens it.
    view.isPanelOpen = true;
    startAtTop.panel = true;
    draw();
    return;
  }

  if (target.closest('[data-back-to-day]')) {
    view.openEventKey = null;
    view.pickedRowKey = null;
    view.openedFromDay = null;
    startAtTop.panel = true;
    draw();
    return;
  }

  // A white line on a bar shows its time, as on hover, and opens nothing. So does a
  // play window's line (Wild Brawl).
  const lineMark = target.closest<HTMLElement>('.bar-mark, .bar-window');
  if (lineMark) {
    document.querySelectorAll('.bar-mark.show-time, .bar-window.show-time').forEach(other => {
      if (other !== lineMark) other.classList.remove('show-time');
    });
    lineMark.classList.toggle('show-time');
    return;
  }

  // A pencil opens its form in place; Cancel closes it.
  const editButton = target.closest<HTMLElement>('[data-edit]');
  // A remove or unlink asks in the pop-up (removeAskMarkup); its Remove does it.
  const removeYes = target.closest<HTMLElement>('[data-remove-yes]');
  if (removeYes) {
    void removeFromWorkingPage(removeYes.dataset.removeYes as string);
    return;
  }
  // A tap inside the pop-up's box, not on its buttons, keeps it open.
  if (target.closest('.leave-prompt-box') && !target.closest('button') && /^(remove|unlink)\|/.test(view.editing ?? '')) return;
  // Adding results: a lane tapped turns won or lost, a ranking row moves up or down.
  const lane = target.closest<HTMLElement>('[data-ac-lane]');
  if (lane) { toggleChampionshipLane(lane); return; }
  const move = target.closest<HTMLElement>('[data-ac-move]');
  if (move) { moveRankingRow(move); return; }
  if (editButton) {
    view.editing = view.editing === editButton.dataset.edit ? null : editButton.dataset.edit as string;
    // Adding results opens the Results tab, being filled in.
    if (/^(championship-result|add-result|svs-result|sunfire-result)\|/.test(view.editing ?? '')) view.openInfoTab = 'results';
    // The head's forms open at the top of the event's page.
    if (view.editing?.startsWith('head|')) startAtTop.panel = true;
    draw();
    return;
  }
  if (target.closest('[data-cancel-edit]')) {
    view.editing = null;
    draw();
    return;
  }

  // A + under a list being edited adds one more row, numbered after the last.
  const addRow = target.closest<HTMLElement>('[data-add-row]');
  if (addRow) {
    const list = addRow.parentElement?.parentElement;
    const template = list?.querySelector<HTMLTemplateElement>('template[data-row-template]');
    if (list && template) {
      const count = list.querySelectorAll('[data-row]').length;
      const row = template.content.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
      if (row) {
        const number = row.querySelector('[data-row-number]');
        if (number) number.textContent = String(count + 1);
        template.before(row);
        row.querySelector<HTMLInputElement>('input')?.focus();
      }
    }
    return;
  }

  const workChoice = target.closest<HTMLElement>('[data-work-choice]');
  if (workChoice) {
    const [name, value] = (workChoice.dataset.workChoice as string).split('|');
    workChoices.set(name, value);
    draw();
    return;
  }
  const opponentToggle = target.closest<HTMLElement>('[data-opponent-toggle]');
  if (opponentToggle) {
    const name = 'opponents-' + opponentToggle.dataset.opponentToggle;
    workChoices.set(name, workChoices.get(name) === 'on' ? '' : 'on');
    rememberChoices();
    draw();
    return;
  }
  const rosterStatus = target.closest<HTMLElement>('[data-roster-status]');
  if (rosterStatus && person) {
    const roster = (tableRows.get('rosters') ?? []).find(one => String(one.id) === rosterStatus.dataset.rosterStatus);
    if (roster) {
      void saveRow('rosters', { id: roster.id, status: roster.status === 'final' ? 'in_progress' : 'final',
        updated_by: person.userId, updated_at: new Date().toISOString() })
        .then(() => rereadTables('rosters')).then(draw);
    }
    return;
  }
  const approveButton = target.closest<HTMLElement>('[data-approve-alliance]');
  if (approveButton && person) {
    void saveRow('alliances', { id: approveButton.dataset.approveAlliance, status: 'approved',
      approved_by: person.userId, approved_at: new Date().toISOString() })
      .then(() => rereadTables('alliances')).then(draw);
    return;
  }

  const infoTabButton = target.closest<HTMLElement>('[data-info-tab]');
  if (infoTabButton) {
    view.openInfoTab = infoTabButton.dataset.infoTab as string;
    rememberChoices();
    startAtTop.panel = true;
    draw();
    return;
  }

  const rewardListButton = target.closest<HTMLElement>('[data-reward-list]');
  if (rewardListButton) {
    const [eventTypeId, list] = (rewardListButton.dataset.rewardList as string).split('|');
    view.rewardView.openList.set(eventTypeId, list);
    draw();
    return;
  }

  const rewardBandButton = target.closest<HTMLElement>('[data-reward-band]');
  if (rewardBandButton) {
    const [eventTypeId, list, band] = (rewardBandButton.dataset.rewardBand as string).split('|');
    view.rewardView.openBand.set(eventTypeId + '|' + list, band);
    draw();
    return;
  }

  const followButton = target.closest<HTMLElement>('[data-follow-time]');
  if (followButton) {
    const scheduleId = followButton.dataset.followTime as string;
    if (view.followedScheduleIds.has(scheduleId)) view.followedScheduleIds.delete(scheduleId);
    else view.followedScheduleIds.add(scheduleId);
    draw();
    return;
  }

  // A timeline row with an arrow opens or closes from anywhere between its words and its arrow, and works as an
  // accordion: opening one closes the one open before (her, 7 Dec: "Close the last one, open the new one ... they
  // should open from the entire row ... If we tap on the left side, nothing happens"). Only the folds change:
  // nothing is redrawn, so the panel does not move. What is open is kept, so a later redraw leaves it open.
  const foldRow = target.closest('.plan-tip, form.svs-opponent, .svs-opponent-actions')
    ? null : target.closest<HTMLElement>('details[data-points-key] > summary');
  if (foldRow) {
    event.preventDefault();
    const fold = foldRow.parentElement as HTMLDetailsElement;
    const words = foldRow.querySelector('.tree-label');
    if (!words || event.clientX < words.getBoundingClientRect().left) return;
    const opening = !fold.open;
    if (opening) {
      for (const other of Array.from((fold.closest('.event-tree') ?? document).querySelectorAll<HTMLDetailsElement>('details[data-points-key][open]'))) {
        other.open = false;
        view.openPointRows.delete(other.dataset.pointsKey as string);
      }
    }
    fold.open = opening;
    if (opening) view.openPointRows.add(fold.dataset.pointsKey as string);
    else view.openPointRows.delete(fold.dataset.pointsKey as string);
    // The rows below moved: the dots between marked points (the shop's extra day) are placed again.
    layOutTimelineDots(fold.closest('.event-page') ?? document);
    return;
  }

  // Any other tap on a row marks the row. The fold under it must not open or close.
  // Tapping a picture's tip in a timeline shows the tip; it does not pick the row.
  // The SvS opponent's box and Save on the Matchmaking line take the tap themselves.
  if (target.closest('form.svs-opponent, .svs-opponent-actions')) return;
  const rowButton = target.closest('.plan-tip') ? null : target.closest<HTMLElement>('[data-row-key]');
  if (rowButton) {
    event.preventDefault();
    const key = rowButton.dataset.rowKey as string;
    view.pickedRowKey = view.pickedRowKey === key ? null : key;
    draw();
    return;
  }

  const openEventButton = target.closest<HTMLElement>('[data-open-event]');
  if (openEventButton) {
    openEventFrom(openEventButton, target);
    draw();
    return;
  }

  if (target.closest('[data-close-day]')) { view.isPanelOpen = false; draw(); return; }

  const dayButton = target.closest<HTMLElement>('[data-day]');
  if (dayButton) {
    view.openEventKey = null;
    view.pickedRowKey = null;
    view.openedFromDay = null;
    view.chosenDay = dayFromText(dayButton.dataset.day as string);
    view.focusDay = view.chosenDay;
    view.isPanelOpen = true;
    if (view.calendarView === 'year') view.calendarView = 'month';
    startAtTop.panel = true;
    draw();
  }
}

const WORKING_FORMS = ['rally-lead', 'fort-reserve', 'buff-share', 'availability', 'roster', 'roster-member', 'plan', 'academy', 'facility', 'setting', 'role',
  'result', 'personal', 'alliance-records', 'opponent-note', 'blacklist', 'plan-note', 'svs-opponent'];

// An SvS's points as whole numbers: "7,480,314,895" and "7480314895" are the same; "11.03B"
// and "645.9M" are read too.
function pointsFromText(value: string): string {
  const clean = value.replace(/[\s,]/g, '');
  if (!clean) return '';
  const short = /^(\d+(?:\.\d+)?)([BMK])$/i.exec(clean);
  if (short) {
    const times = { B: 1e9, M: 1e6, K: 1e3 }[short[2].toUpperCase() as 'B' | 'M' | 'K'];
    return String(Math.round(Number(short[1]) * times));
  }
  if (!/^\d+$/.test(clean)) throw new Error(`"${value}" is not a number of points.`);
  return clean;
}

// "02:14:01" (or "2:14:01", or "53:39") as seconds.
function secondsFromText(value: string): number {
  const parts = value.trim().split(':').map(Number);
  if (!parts.length || parts.some(part => !Number.isInteger(part) || part < 0) || parts.length > 3) {
    throw new Error(`"${value}" is not a time held (02:14:01).`);
  }
  return parts.reduce((total, part) => total * 60 + part, 0);
}

// The SvS editor's fields turned into what an SvS keeps: points as whole numbers, the
// totals and the two parts' results worked out from them where they are in, each
// Occupation Ranking row as detail hold_N ("ours|DVL|7090", ours when the tag is one of
// our alliances), the State of Power result from the two parts, and the president
// ("[DVL]name") as our alliance or, for an outside one, the tag as a detail.
function svsDetailsFromEdit(values: FormData, isSvs: boolean): { allianceId: string | null; name: string | null } {
  const pointFields: string[] = [];
  values.forEach((_value, name) => { if (name.startsWith('detail_points_')) pointFields.push(name); });
  for (const name of pointFields) {
    values.set(name, pointsFromText(String(values.get(name) ?? '').trim()));
  }
  const tags = values.getAll('hold_tag').map(one => String(one).trim());
  const times = values.getAll('hold_time').map(one => String(one).trim());
  // The rows are typed in any order and sorted on saving, longest hold first.
  const holds: { side: string; tag: string; seconds: number }[] = [];
  tags.forEach((tag, index) => {
    if (!tag && !times[index]) return;
    if (!tag) throw new Error('Each row of the ranking needs its alliance tag.');
    holds.push({ side: alliances.some(one => one.tag === tag) ? 'ours' : 'theirs', tag, seconds: secondsFromText(times[index] || '0') });
  });
  holds.sort((left, right) => right.seconds - left.seconds)
    .forEach((hold, index) => values.set('detail_hold_' + (index + 1), `${hold.side}|${hold.tag}|${hold.seconds}`));
  if (isSvs) {
    // Where the days are in, Preparation's totals are their sums, and its result follows
    // from them once all five days are in. Where the ranking is in, the Battle is won
    // when the longest hold is one of our alliances.
    const days = [1, 2, 3, 4, 5].map(day =>
      [Number(values.get('detail_points_ours_' + day) || NaN), Number(values.get('detail_points_theirs_' + day) || NaN)] as [number, number]);
    if (days.some(([ours, theirs]) => Number.isFinite(ours) || Number.isFinite(theirs))) {
      values.set('detail_points_ours', String(days.reduce((sum, [day]) => sum + (Number.isFinite(day) ? day : 0), 0)));
      values.set('detail_points_theirs', String(days.reduce((sum, [, day]) => sum + (Number.isFinite(day) ? day : 0), 0)));
      values.set('detail_preparation', preparationOutcome(days));
    } else {
      // The two totals typed without the days: the bigger total wins. Never a result picked
      // without its numbers (Roxanne, 27 Nov night: "Without the details, we have no records").
      values.set('detail_preparation', totalsOutcome(Number(values.get('detail_points_ours') || NaN),
        Number(values.get('detail_points_theirs') || NaN)));
    }
    values.set('detail_castle_battle', holds.length ? (holds[0].side === 'ours' ? 'win' : 'loss') : '');
  }
  const preparation = String(values.get('detail_preparation') ?? '');
  const battle = String(values.get('detail_castle_battle') ?? '');
  if (preparation && battle) values.set('detail_result', preparation === battle ? preparation : 'draw');
  const president = String(values.get('president') ?? '').trim();
  const match = /^\[([^\]]+)\]\s*(.+)$/.exec(president);
  if (president && !match) throw new Error('Pick the president from the players found.');
  if (!match) return { allianceId: null, name: null };
  const ours = alliances.find(one => one.tag === match[1]);
  if (!ours) values.set('detail_president_tag', match[1]);
  return { allianceId: ours?.id ?? null, name: match[2].trim() };
}

// The transfer pages read their own copy of the transfers and their lists.
async function reloadTransfers(): Promise<void> {
  [transfers, invites] = await Promise.all([
    loadTransfers().catch(() => transfers),
    loadInvites().catch(() => invites)
  ]);
}

// Forms: the player's account, a farm or alt to add, and the forms the pencils open.
// A form being saved is not saved again until it is done, however many times Save is pressed (her, 26 Dec: Sunfire was
// saved twice, because Save stands outside its form and stayed lit).
const formsBeingSaved = new Set<string>();

// Saves one of the working pages' forms and reads its tables again. The form is found
// again on the page, since the page may have been drawn again in between.
// With accounts given (an event's answer), it is saved for each of them in turn.
function submitWorkingForm(formName: string, key: string, values: FormData, userId: string, accountIds: string[] = []): void {
  const savedForm = `${formName}|${key}`;
  if (formsBeingSaved.has(savedForm)) return;
  formsBeingSaved.add(savedForm);
  const text = (name: string) => String(values.get(name) ?? '').trim();
  const liveForm = () => document.querySelector<HTMLFormElement>(`form[data-form="${formName}"]`);
  // Its own buttons, also those standing outside it (form="..."), as Save on the tabs' line.
  const buttonsOf = (form: HTMLFormElement | null) => Array.from(form?.elements ?? [])
    .filter((one): one is HTMLButtonElement => one instanceof HTMLButtonElement);
  for (const button of buttonsOf(liveForm())) button.disabled = true;
  const saving = accountIds.length === 0 ? saveWorkingForm(formName, key, text, values, userId) : (async () => {
    let tables: string[] = [];
    for (const id of accountIds) {
      values.set('save_for', id);
      tables = await saveWorkingForm(formName, key, text, values, userId);
    }
    return tables;
  })();
  saving
    .then(async tables => { view.editing = null; await rereadTables(...tables); draw(); })
    .catch(problem => {
      const form = liveForm();
      for (const button of buttonsOf(form)) button.disabled = false;
      const message = form?.querySelector<HTMLElement>('[data-form-message]');
      if (message) message.textContent = problem instanceof Error ? problem.message : String(problem);
    })
    .finally(() => { formsBeingSaved.delete(savedForm); });
}

// ---------------------------------------------------------------------------
// SvS availability (Roxanne, 3 Dec): a question over every page from the first day of
// preparation until the castle ends, asked of every account (main and alts) until it is
// answered; "we bug them with the same question every day". Later puts it off until the next
// day. A red dot on the photo while an account has not answered; the menu holds
// "SvS availability" with the answer, which opens the same question to change it.

// The castle of the SvS under way: its day, and the period the question is asked in.
function svsCastle(): { battleDate: string; day: number; start: number; end: number } | null {
  const now = nowMinute();
  const today = Math.floor(now / MINUTES_PER_DAY);
  const runs = runsBetween(today - 10, today + 40);
  const castle = runs.filter(one => one.eventTypeId === 'castle-battle' && one.endMinute > now)
    .sort((left, right) => left.startMinute - right.startMinute)[0];
  if (!castle) return null;
  const prep = runs.filter(one => one.eventTypeId === 'svs-prep' && one.startMinute <= castle.startMinute &&
    one.startMinute > castle.startMinute - 10 * MINUTES_PER_DAY).sort((left, right) => left.startMinute - right.startMinute)[0];
  if (!prep || now < prep.startMinute) return null;
  return { battleDate: textFromDay(castle.startDay), day: castle.startDay, start: prep.startMinute, end: castle.endMinute };
}

// The battle whose attendance is asked now: an SvS from its first day of preparation, or a Frostdragon Tyrant from a
// week before its first day, each until its battle is over.
interface BattleWindow { look: BattleWindowLook; battleDate: string; day: number; start: number; end: number }

function battleWindow(): BattleWindow | null {
  const castle = svsCastle();
  if (castle) return { look: SVS_WINDOW, ...castle };
  const run = tyrantRunNow();
  return run && run.end > nowMinute() ? run : null;
}

// Frostdragon Tyrant's run (sign-up on day 1, the battle on day 7, 11:00-18:00 UTC), from a week before it starts, when
// the game's countdown shows it (Roxanne, 10 Dec: "the availability should be sent and be filled as soon as this week
// started ... because then it's only gonna be a few days to set up everything"), until the next one's week: its
// Attendance and Roster stay in sight between two runs, as SvS's do.
const TYRANT_ASKED_BEFORE_DAYS = 7;
function tyrantRunNow(): BattleWindow | null {
  const now = nowMinute();
  const today = Math.floor(now / MINUTES_PER_DAY);
  const run = runsBetween(today - 70, today + TYRANT_ASKED_BEFORE_DAYS + 1)
    .filter(one => one.eventTypeId === 'tyrant' && one.startMinute - TYRANT_ASKED_BEFORE_DAYS * MINUTES_PER_DAY <= now)
    .sort((left, right) => right.startMinute - left.startMinute)[0];
  if (!run) return null;
  const day = run.startDay + 6;
  return { look: TYRANT_WINDOW, battleDate: textFromDay(day), day, start: run.startMinute,
    end: day * MINUTES_PER_DAY + TYRANT_WINDOW.startUtc + TYRANT_WINDOW.length };
}

// The person's accounts that answer (main and alts), each with its answer for this battle.
function availabilityAccounts(battleDate: string, eventTypeId = 'svs'): AskAccount[] | null {
  const answers = rowsOf('battle_availability');
  if (!person || !answers) return null;
  return myGameAccounts().filter(one => one.in_game_id).map(row => {
    const shown = barAccountOf(row);
    const saved = answers.find(one => one.battle_date === battleDate && String(one.event_type_id ?? 'svs') === eventTypeId &&
      String(one.player_id) === String(row.in_game_id));
    return { playerId: String(row.in_game_id), name: shown.name || String(row.in_game_id), avatar: shown.avatar,
      kindWord: row.kind === 'main' ? 'Main' : 'Alt', answer: saved ? answerOf(saved) : null };
  });
}

function availabilityDot(): boolean {
  const castle = battleWindow();
  return Boolean(castle && availabilityAccounts(castle.battleDate, castle.look.eventTypeId)?.some(one => !one.answer));
}

// The menu's line: the answer of the account the player is on.
function availabilityMenuItem(): { word: string; answer: string; dot: boolean } | null {
  const castle = battleWindow();
  if (!castle) return null;
  const accounts = availabilityAccounts(castle.battleDate, castle.look.eventTypeId) ?? [];
  const on = accounts.find(one => one.playerId === String(myAccountRow()?.in_game_id ?? '')) ?? accounts[0];
  const answer = on?.answer;
  return {
    word: castle.look.menuWord,
    answer: !answer ? 'Not answered' : answer.cannotAttend ? "Can't attend"
      : `${castleClock(answer.arrive ?? 0, 0, castle.look.startUtc)}–${castleClock(answer.leave ?? 0, 0, castle.look.startUtc)} UTC`,
    dot: accounts.some(one => !one.answer)
  };
}

let availabilityAsked = false;
let askState: AskState | null = null;
const LATER_KEY = 'svsAvailabilityLater';

// Asked by itself once a day while an account has not answered, unless put off today.
function maybeAskAvailability(): void {
  // An open question takes the accounts' names and pictures once the game's copies arrive.
  if (askState) {
    if (askState.forPlayer) return;
    const fresh = availabilityAccounts(askState.battleDate, askState.look.eventTypeId);
    const holder = document.querySelector<HTMLElement>('.availability-question');
    if (fresh && holder && fresh.some((one, index) => one.name !== askState?.accounts[index]?.name || one.avatar !== askState?.accounts[index]?.avatar)) {
      askState.accounts = fresh;
      holder.innerHTML = availabilityAsk(askState);
      watchAvailabilitySlider(holder, askState);
    }
    return;
  }
  if (availabilityAsked || !person) return;
  const castle = battleWindow();
  if (!castle) return;
  const accounts = availabilityAccounts(castle.battleDate, castle.look.eventTypeId);
  if (!accounts) return;
  availabilityAsked = true;
  let later = '';
  try { later = localStorage.getItem(LATER_KEY) ?? ''; } catch { /* storage can be closed */ }
  if (later === castle.look.eventTypeId + '|' + castle.battleDate + '|' + todayNumber()) return;
  if (accounts.some(one => !one.answer)) openAvailabilityAsk();
}

function openAvailabilityAsk(index?: number): void {
  const castle = battleWindow();
  const accounts = castle ? availabilityAccounts(castle.battleDate, castle.look.eventTypeId) : null;
  if (!castle || !accounts?.length) return;
  const on = accounts.findIndex(one => one.playerId === String(myAccountRow()?.in_game_id ?? ''));
  const unanswered = accounts.findIndex(one => !one.answer);
  const picked = index ?? (unanswered >= 0 ? unanswered : Math.max(0, on));
  askState = { look: castle.look, battleDate: castle.battleDate, dayText: longDayText(castle.day), accounts, index: picked,
    ...startTimes(accounts[picked], castle.look.length), offset: -new Date().getTimezoneOffset() };
  showAvailabilityAsk(askState);
}

function showAvailabilityAsk(state: AskState): void {
  document.querySelector('.availability-question')?.remove();
  const holder = document.createElement('div');
  holder.className = 'availability-question';
  holder.innerHTML = availabilityAsk(state);
  document.body.appendChild(holder);
  watchAvailabilitySlider(holder, state);
}

// "Answer for a player" over an Attendance list (her, 15 Dec 03:02-03:22): a leader picks a player who answered in the
// game, with the same search as Add player, and saves the answer in the player's own pop-up; it shows "by" that leader
// until the player answers himself. Never over an answer the player gave.
const ANSWER_FOR_SEARCH = 'answerfor';
let answerForWindow: { look: BattleWindowLook; battleDate: string; day: number } | null = null;

function answerForMarkup(look: BattleWindowLook, battleDate: string, day: number): string {
  if (!answersForPlayers(person)) return '';
  answerForWindow = { look, battleDate, day };
  return `<button type="button" class="edit-button" data-answer-for="open">${ADD_ICON}<span><span class="words">Answer for a player</span>${keyHint('H')}</span></button>`;
}

// The pop-up opens at once with the cursor in the player's box (her, 16 Dec).
function answerForClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-answer-for]');
  if (!button || !answerForWindow) return false;
  const at = answerForWindow;
  forgetPlayerSearch(ANSWER_FOR_SEARCH);
  askState = { look: at.look, battleDate: at.battleDate, dayText: longDayText(at.day), accounts: [], index: 0,
    arrive: 0, leave: at.look.length, offset: -new Date().getTimezoneOffset(), forPlayer: true, searchKey: ANSWER_FOR_SEARCH };
  showAvailabilityAsk(askState);
  focusPlayerSearch(ANSWER_FOR_SEARCH);
  return true;
}

// Keyboard shortcuts on the Tyrant Line-up (her, 16 Dec 13:06): Ctrl+P adds a player, Ctrl+A adds an alliance (Cmd on a
// Mac); Ctrl+H answers for a player (hours; her, 13:09, as Ctrl+T is the browser's new tab). Never while typing in a box
// or with a pop-up open, so Ctrl+A still selects the text in a box.
const LINE_UP_KEYS: Record<string, string> = { p: '[data-tyrant="addplayer"]', a: '[data-tyrant="adding"]', h: '[data-answer-for="open"]' };
function lineUpKeys(event: KeyboardEvent): void {
  const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]');
  // A list open in a player box: the arrows and Enter pick there (player-search.ts).
  if (handlePlayerSearchKeys(event)) return;
  if (event.key === 'Enter' && event.target instanceof HTMLElement && event.target.matches('[data-player-search-input]')) {
    const box = event.target.closest<HTMLElement>(`[data-player-search="${ANSWER_FOR_SEARCH}"], [data-player-search="${TYRANT_ADD_SEARCH}"], [data-player-search="${LEADS_ADD_SEARCH}"]`);
    // With the player picked, a second Enter in Add player adds him to the alliance and role lit (her, 16 Dec 13:18).
    const key = box?.dataset.playerSearch ?? '';
    const add = (key === TYRANT_ADD_SEARCH || key === LEADS_ADD_SEARCH) && playerSearchChoice(key)
      ? box?.closest('.add-panel')?.querySelector<HTMLElement>('[data-tyrant^="addconfirm|"], [data-leads^="confirm|"]') : null;
    if (add) { event.preventDefault(); event.stopImmediatePropagation(); add.click(); }
    return;
  }
  if (event.repeat || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
  if (typing || document.querySelector('.availability-question')) return;
  // Ctrl+H works wherever Answer for a player is (SvS's Attendance too); the others on the Tyrant Line-up.
  const selector = LINE_UP_KEYS[event.key.toLowerCase()];
  const found = !selector ? null : event.key.toLowerCase() === 'h' ? document.querySelector<HTMLElement>(selector)
    : document.querySelector<HTMLElement>('.tr-controls ' + selector);
  if (!found) return;
  event.preventDefault();
  found.click();
}

// The shortcut written on its button, on a computer (her, 16 Dec: "it would be nice if we saw the shortcuts somewhere").
const keyHint = (letter: string) => `<kbd class="key-hint">${/Mac|iPhone|iPad/.test(navigator.platform) ? '\u2318' : 'Ctrl'} ${letter}</kbd>`;

// The cursor in a player box, so typing starts at once.
function focusPlayerSearch(key: string): void {
  window.requestAnimationFrame(() =>
    document.querySelector<HTMLInputElement>(`[data-player-search="${key}"] [data-player-search-input]`)?.focus());
}

function answerForPicked(): void {
  const player = playerSearchChoice(ANSWER_FOR_SEARCH);
  const state = askState;
  if (!player || !state?.forPlayer) return;
  const allianceId = alliances.find(one => one.tag.toLowerCase() === (player.alliance ?? '').toLowerCase())?.id ?? null;
  const line = (attendanceOf(state.look.eventTypeId, state.battleDate) ?? []).find(one => one.player.playerId === player.id);
  state.note = !answersForPlayerOf(person, allianceId) ? 'Only players of your alliance.'
    : line && !line.answer.answeredBy ? `${player.name} answered.` : '';
  const account: AskAccount = { playerId: player.id, name: player.name, avatar: player.avatar,
    kindWord: player.alliance ? `[${player.alliance}]` : '', answer: line?.answer ?? null };
  state.accounts = state.note ? [] : [account];
  state.index = 0;
  Object.assign(state, startTimes(state.accounts[0], state.look.length));
  const holder = document.querySelector<HTMLElement>('.availability-question');
  if (holder) { holder.innerHTML = availabilityAsk(state); watchAvailabilitySlider(holder, state); }
}

function closeAvailabilityAsk(): void {
  askState = null;
  document.querySelector('.availability-question')?.remove();
}

function handleAvailabilityClick(target: HTMLElement): boolean {
  if (!askState || !target.closest('.availability-question')) return false;
  const state = askState;
  const account = target.closest<HTMLElement>('[data-av-account]');
  if (account) { openAvailabilityAsk(Number(account.dataset.avAccount)); return true; }
  const action = target.closest<HTMLElement>('[data-av]')?.dataset.av;
  // A tap inside the box but not on a button does nothing; a tap beside it is Later.
  if (!action || (action === 'later' && target.closest('.leave-prompt-box') && !target.closest('button'))) return true;
  if (action === 'later' && state.forPlayer) { closeAvailabilityAsk(); return true; }
  if (action === 'later') {
    try { localStorage.setItem(LATER_KEY, state.look.eventTypeId + '|' + state.battleDate + '|' + todayNumber()); } catch { /* storage can be closed */ }
    closeAvailabilityAsk();
    return true;
  }
  const playerId = state.accounts[state.index]?.playerId;
  if (!playerId) return true;
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.availability-question button'));
  buttons.forEach(one => { one.disabled = true; });
  void saveBattleAnswer(state.look.eventTypeId, state.battleDate, playerId, { cannotAttend: action === 'cant', arrive: state.arrive, leave: state.leave })
    .then(() => rereadTables('battle_availability'))
    .then(() => {
      attendanceLines.delete(state.look.eventTypeId + '|' + state.battleDate);
      if (state.forPlayer) { closeAvailabilityAsk(); forgetPlayerSearch(ANSWER_FOR_SEARCH); draw(); return; }
      // The next account still to answer, or done.
      const accounts = availabilityAccounts(state.battleDate, state.look.eventTypeId) ?? [];
      const next = accounts.findIndex(one => !one.answer);
      if (next >= 0) openAvailabilityAsk(next); else closeAvailabilityAsk();
      draw();
    })
    .catch(() => buttons.forEach(one => { one.disabled = false; }));
  return true;
}

// The next Sunfire Castle of an SvS, for its Plan and Battle map: planning can start before the
// preparation days, so this is the next castle not over yet.
// The last SvS's Sunfire Castle, while no Matchmaking has started since: Attendance and Plan keep showing it until the
// next SvS's Matchmaking, as Side by side keeps its opponent (Roxanne, 10 Dec: "you should show the former plans if
// there were any", "same for attendance").
function previousSvsCastle(): { battleDate: string; day: number } | null {
  const now = nowMinute();
  const today = Math.floor(now / MINUTES_PER_DAY);
  const runs = runsBetween(today - 60, today + 1);
  const latest = (eventTypeId: string) => runs.filter(one => one.eventTypeId === eventTypeId && one.startMinute <= now)
    .sort((left, right) => right.startMinute - left.startMinute)[0];
  const castle = latest('castle-battle');
  const matchmaking = latest('svs-matchmaking');
  if (!castle || castle.endMinute > now || (matchmaking && matchmaking.startMinute > castle.startMinute)) return null;
  return { battleDate: textFromDay(castle.startDay), day: castle.startDay };
}

function svsBattleDay(): { battleDate: string; day: number } | null {
  const now = nowMinute();
  const today = Math.floor(now / MINUTES_PER_DAY);
  const castle = runsBetween(today - 2, today + 40).filter(one => one.eventTypeId === 'castle-battle' && one.endMinute > now)
    .sort((left, right) => left.startMinute - right.startMinute)[0];
  return castle ? { battleDate: textFromDay(castle.startDay), day: castle.startDay } : null;
}

// SvS > Plan and Battle map (Roxanne, 3 Dec), drawn by src/ui/battle-planning.ts.
function battlePageMarkup(which: 'plan' | 'map' | 'bar'): string {
  const context = battleContext();
  if (!context) return '<div class="work-page"><p class="work-empty">No Sunfire Castle is coming up.</p></div>';
  return which === 'bar' ? svsPlanBarMarkup(context) : which === 'plan' ? svsPlanMarkup(context) : svsBattleMapMarkup(context);
}

// Frostdragon Tyrant's map, drafted and published as the SvS map (her, 12 Dec: "do it like SvS"), by the battle roles,
// kept under the Tyrant battle's day.
function tyrantMap(run: BattleWindow) {
  const main = person ? myGameAccounts().find(one => one.kind === 'main') : undefined;
  // The alliances picked in Line-up, in the site's order: "Join ICE" or "Join ICE or TFS" (her, 12 Dec).
  const rosters = tyrantRun()?.rosters ?? [];
  const ordered = inAllianceOrder(rosters, roster => allianceById(String(roster.alliance_id)) ??
    { id: String(roster.alliance_id), tag: String(roster.alliance_id), sortOrder: 999, isMain: false, isStateAlliance: false, mainAllianceId: null } as Alliance);
  const tagOf = (roster: Row) => allianceById(String(roster.alliance_id))?.tag ?? String(roster.alliance_id);
  const playing = ordered.map(tagOf);
  // None picked yet: the state alliance (her, 12 Dec 07:49: "the state alliance, which is ICE").
  const stateTag = alliancesStillHere(alliances).find(one => one.isStateAlliance)?.tag;
  if (!playing.length && stateTag) playing.push(stateTag);
  const context: BattleContext = {
    battleDate: run.battleDate, dayStart: run.day * MINUTES_PER_DAY, now: nowMinute(),
    userId: person?.userId ?? '', userName: main ? barAccountOf(main).name : person?.loginName ?? '',
    signedIn: Boolean(person), isAdmin: isAdmin(person), isPlanner: managesBattles(person),
    ourState: Number(STATE_NUMBER), theirState: null,
    alliances: alliancesStillHere(alliances).map(one => ({ tag: one.tag, colour: one.baseColor })),
    planTab: 'plan', mapMode: 'areas', generation: 14, playing
  };
  // The map and the instructions (the SvS plan's pieces), both drafted by the battle roles.
  const map = tyrantMapMarkup(context);
  // Level 6 reached per registered alliance (her, 18 Dec 13:39), in the alliances' order; each ticked by its own R4s and R5s.
  const levelSix = ordered.map(roster => ({ rosterId: Number(roster.id), tag: tagOf(roster),
      reached: roster.chest_level_six === true, mayTick: leadsAlliance(person, String(roster.alliance_id)) }));
  return { playing, admin: isAdmin(person), ...map, plan: tyrantPlanMarkup(context), levelSix, levelSixOpen: workChoices.get('ts-six') === 'open' };
}

function battleContext(): BattleContext | null {
  const battle = previousSvsCastle() ?? svsBattleDay();
  if (!battle) return null;
  const main = person ? myGameAccounts().find(one => one.kind === 'main') : undefined;
  const runDate = lastSvsRun();
  const context: BattleContext = {
    battleDate: battle.battleDate, dayStart: battle.day * MINUTES_PER_DAY, now: nowMinute(),
    userId: person?.userId ?? '', userName: main ? barAccountOf(main).name : person?.loginName ?? '',
    signedIn: Boolean(person), isAdmin: isAdmin(person), isPlanner: managesBattles(person),
    ourState: Number(STATE_NUMBER), theirState: runDate ? svsOpponentOf(runDate).state : null,
    alliances: alliancesStillHere(alliances).map(one => ({ tag: one.tag, colour: one.baseColor })),
    // On SvS's Battle the switch decides; the phone's Plan / Ratio & joiners tabs stay for a plan opened on its own.
    planTab: (openSubPageId() === 'battle' ? battleSide() === 'formations' : workChoices.get('bt-plan-tab') === 'setup') ? 'setup' : 'plan',
    mapMode: workChoices.get('bt-map-mode') === 'areas' ? 'areas' : 'players',
    // The heroes the state has; Gen 14 is the last whose classes are known when its generation is not.
    generation: generationOnDay(battle.day) ?? 14
  };
  return context;
}

// Every tab of an event starts reading as soon as the event opens, so switching tabs shows them at once (Roxanne,
// 10 Dec: "When I swap between those tabs, it takes a long time for things to load ... Load them in the background").
// Each read happens once per visit; later calls only look at what is already kept.
function warmEvent(eventTypeId: string): void {
  if (eventTypeId === 'svs') {
    const castle = svsCastle() ?? previousSvsCastle();
    if (castle) attendanceOf('svs', castle.battleDate);
    boardsValueOf(Number(STATE_NUMBER));
    const runDate = lastSvsRun();
    const opponent = runDate ? svsOpponentOf(runDate).state : null;
    if (opponent) boardsValueOf(opponent);
    const context = battleContext();
    if (context) warmBattle(context);
  } else if (eventTypeId === 'tyrant') {
    const window = tyrantRunNow();
    if (window) attendanceOf('tyrant', window.battleDate);
    rowsOf('rosters');
    rowsOf('roster_members');
    rowsOf('event_run_alliances');
  }
}

// SvS > Attendance: everyone's answers for the castle under way, read once and again after an answer.
const attendanceLines = new Map<string, AttendanceLine[] | 'reading'>();
// SvS's Battle (Roxanne, 10 Dec): Attendance, the Plan and the Plan's formations in one row, the Plan in the middle. On a
// computer all three show (battle-plan.css); on a phone one part at a time, kept in workChoices.
function battleSide(): 'attendance' | 'plan' | 'formations' {
  const side = workChoices.get('svs-battle-side');
  return side === 'plan' || side === 'formations' ? side : 'attendance';
}

function svsBattleMarkup(): string {
  return `<div class="svs-battle shows-${battleSide()}"><div class="svs-battle-track">` +
    `<div class="svs-battle-attendance tr-card glass">${attendanceMarkup()}</div>${battlePageMarkup('plan')}</div></div>`;
}

// The row under the top bar: on a computer the Plan's drafts bar (all three parts show); on a phone the switch between
// Attendance, the Plan and the Formations, one shown at a time.
function battleSwitch(): string {
  const side = battleSide();
  return `<div class="battle-bar on-computer">${battlePageMarkup('bar')}</div>` +
    // The phone's small tabs, as Frostdragon Tyrant's (her, 13 Dec 04:05: "The extra tabs for sliding get the same style").
    `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone" role="tablist" aria-label="What to show">` +
    ([['attendance', 'Attendance'], ['plan', 'Plan'], ['formations', 'Formations']] as [string, string][]).map(([value, word]) =>
      `<button type="button" class="info-tab" role="tab" aria-selected="${value === side}" data-battle-side="${value}">${word}</button>`).join('') + '</div>';
}

// The answers of a battle, read once and kept until someone answers again.
// What the game read of the players picked without an answer, by battle and players (readUnanswered).
const unansweredLines = new Map<string, AttendanceLine[] | 'reading'>();
function unansweredOf(ids: string[], battleDate: string): AttendanceLine[] | null {
  if (!ids.length) return [];
  const key = battleDate + '|' + ids.slice().sort().join(',');
  const lines = unansweredLines.get(key);
  if (!lines && person) {
    unansweredLines.set(key, 'reading');
    void readUnanswered(ids, battleDate).then(read => { unansweredLines.set(key, read); drawSoon(); })
      .catch(() => unansweredLines.delete(key));
  }
  return Array.isArray(lines) ? lines : null;
}

function attendanceOf(eventTypeId: string, battleDate: string): AttendanceLine[] | null {
  const key = eventTypeId + '|' + battleDate;
  const lines = attendanceLines.get(key);
  if (!lines && person) {
    attendanceLines.set(key, 'reading');
    void readAttendance(battleDate, eventTypeId).then(read => { attendanceLines.set(key, read); keepRead('attendance:' + key, read); drawSoon(); })
      .catch(() => attendanceLines.delete(key));
  }
  if (Array.isArray(lines)) return lines;
  // While it is read, what this device kept from the last visit.
  return person ? keptRead<AttendanceLine[]>('attendance:' + key) ?? null : null;
}

// ---------------------------------------------------------------------------
// Frostdragon Tyrant's Roster (tyrant-roster.ts): its rosters are kept per alliance under the run's battle day.

interface TyrantRun { battleDate: string; rosters: Row[]; members: Row[] }

// An alliance's "Level 6 reached" on the Tyrant timeline, by its R4s and R5s (her, 18 Dec 13:39).
async function tickLevelSix(rosterId: number, reached: boolean): Promise<void> {
  try {
    await setRosterLevelSix(rosterId, reached);
    await rereadTables('rosters');
  } catch (error) {
    window.alert(`Not saved: ${(error as Error).message}`);
  }
  draw();
}

function tyrantRun(): TyrantRun | null {
  const run = tyrantRunNow();
  const rosters = rowsOf('rosters');
  const members = rowsOf('roster_members');
  if (!run || !rosters || !members) return null;
  const ofRun = rosters.filter(one => one.event_type_id === 'tyrant' && one.event_date === run.battleDate)
    .sort((left, right) => Number(left.id) - Number(right.id));
  return { battleDate: run.battleDate, rosters: ofRun, members: members.filter(one => ofRun.some(roster => roster.id === one.roster_id)) };
}

function allianceTagOf(allianceId: unknown): string {
  return alliances.find(one => one.id === allianceId)?.tag ?? String(allianceId ?? '');
}

// The run whose state-alliance list was added on opening, so it is added once.
let tyrantStateListAdded = '';

function tyrantRosterMarkup(): string {
  const window = tyrantRunNow();
  if (!window) return '<div class="work-page"><p class="work-empty">Frostdragon Tyrant opens on its first day.</p></div>';
  const lines = attendanceOf('tyrant', window.battleDate);
  const run = tyrantRun();
  const mayEdit = managesBattles(person);
  // A new run starts with the state alliance's list in place (her, 12 Dec: "the empty list already has ICE ... by default
  // the state alliance and by default selected"): the first planner to open it adds it, once.
  const stateAllianceId = alliancesStillHere(alliances).find(one => one.isStateAlliance)?.id;
  if (mayEdit && run && run.rosters.length === 0 && stateAllianceId && tyrantStateListAdded !== run.battleDate) {
    tyrantStateListAdded = run.battleDate;
    void changeTyrantRoster('alliance|' + stateAllianceId);
  }
  const sort = (workChoices.get('attendance-sort') || 'times') as AttendanceSort;
  if ((run?.members ?? []).length) statePlayers();
  const rosters = run?.rosters ?? [];
  const members = run?.members ?? [];
  // Those picked into a list who have not answered are in Attendance too, with No reply for their time and what the game
  // read of them (her, 16 Dec 13:43-13:45); while that is read, their name, picture and power from the state's rosters.
  const answered = new Set((lines ?? []).map(one => one.player.playerId));
  const unansweredIds = Array.from(new Set(members.map(one => String(one.in_game_id)).filter(id => !answered.has(id))));
  const unanswered: AttendanceLine[] = unansweredOf(unansweredIds, window.battleDate) ?? unansweredIds.map((playerId, index) => {
      const one = members.find(member => String(member.in_game_id) === playerId);
      const known = rosterEntries.get(playerId)?.member;
      const power = known?.power === undefined || known?.power === null || !Number.isFinite(Number(known.power)) ? null : Number(known.power);
      const player: Invite = { id: -1 - index, windowId: 0, playerId, list: 'ordinary', position: 0, setStatus: null, transferredAt: null,
        gameReadAt: null, groupNumber: null, contactTag: '', contactName: '', contactPlayerId: '',
        name: String(known?.nick_name ?? '') || String(one?.in_game_name ?? ''), avatar: known?.avatar_url ?? null, power, state: null,
        furnace: null, kills: null, labyrinth: null, migrantScore: null, troops: {}, skills: {}, onSite: false };
      return { player, noReply: true, answer: { battleDate: window.battleDate, playerId, cannotAttend: false, arrive: null, leave: null,
        answeredAt: '', answeredBy: null } };
    });
  // A player the game has not read keeps the name saved with the pick.
  for (const line of unanswered) if (!line.player.name) line.player.name = String(members.find(one => String(one.in_game_id) === line.player.playerId)?.in_game_name ?? '');
  const people = (rosterId: unknown, role: string): RosterPerson[] => members
    .filter(one => one.roster_id === rosterId && one.member_role === role)
    .sort((left, right) => Number(left.sort_order) - Number(right.sort_order) || Number(left.id) - Number(right.id))
    .map(one => {
      const line = (lines ?? []).concat(unanswered).find(answer => answer.player.playerId === String(one.in_game_id));
      // A player added without an answer takes his picture and power from the state's rosters (her, 16 Dec: "their data
      // is not linked, photo and power").
      const known = line ? undefined : rosterEntries.get(String(one.in_game_id))?.member;
      const knownPower = known?.power === undefined || known?.power === null ? null : Number(known.power);
      return { memberId: String(one.id), playerId: String(one.in_game_id), name: line?.player.name || String(known?.nick_name ?? '') || String(one.in_game_name ?? ''),
        avatar: line?.player.avatar ?? known?.avatar_url ?? null, power: line?.player.power ?? (Number.isFinite(knownPower) ? knownPower : null) };
    });
  const lists = inAllianceOrder(rosters, roster => allianceById(String(roster.alliance_id)) ??
    { id: String(roster.alliance_id), tag: String(roster.alliance_id), sortOrder: 999, isMain: false, isStateAlliance: false, mainAllianceId: null } as Alliance).map(roster => ({ rosterId: String(roster.id), allianceId: String(roster.alliance_id), tag: allianceTagOf(roster.alliance_id),
    combatants: people(roster.id, 'joiner'), fillers: people(roster.id, 'filler'),
    gamePower: roster.game_power === null || roster.game_power === undefined ? null : Number(roster.game_power) }));
  const choices = lists.map(list => ({ rosterId: list.rosterId, tag: list.tag,
    full: { joiner: list.combatants.length >= COMBATANT_PLACES, filler: list.fillers.length >= FILLER_PLACES } }));
  // ICE unless the row chose another (Roxanne, 10 Dec: "By default it's ice all the time").
  const pickChoice = tyrantPickChoice(rosters);
  const heldBy = (playerId: string) => {
    const member = members.find(one => String(one.in_game_id) === playerId);
    return member ? { rosterId: String(member.roster_id), role: String(member.member_role), memberId: String(member.id) } : null;
  };
  const attendanceHtml = attendancePage({ lines: lines ? lines.concat(unanswered) : unanswered.length ? unanswered : lines, sort, startUtc: TYRANT_WINDOW.startUtc,
    actions: mayEdit && choices.length ? line => pickButtons(line.player.playerId, choices, heldBy(line.player.playerId),
      workChoices.get('tyrant-ally|' + line.player.playerId) || pickChoice.rosterId, pickChoice.role) : undefined,
    actionsHead: PICK_HEADS, playerHead: 'Player', longestFirst: true, withPower: true });
  return tyrantRosterPage({ attendanceHtml, alliances: lists, mayEdit,
    allianceChoices: alliancesStillHere(alliances).map(one => [one.id, one.tag] as [string, string]),
    openTagRosterId: workChoices.get('tyrant-tag-open') ?? '', phoneTab: workChoices.get('ts-phone-lineup') ?? '' });
}

// The power of the last alliance that qualified: this run's once known, and the run before's.
function tyrantQualified(battleDate: string): { last: number | null; now: number | null } {
  const rows = (rowsOf('event_run_alliances') ?? []).filter(one => one.event_type_id === 'tyrant');
  const thisRun = rows.find(one => one.event_date === battleDate);
  const before = rows.filter(one => String(one.event_date) < battleDate && one.qualifying_power !== null)
    .sort((left, right) => String(right.event_date).localeCompare(String(left.event_date)))[0];
  return { last: before ? Number(before.qualifying_power) : null,
    now: thisRun && thisRun.qualifying_power !== null ? Number(thisRun.qualifying_power) : null };
}

// The row under the top bar on Frostdragon Tyrant's Roster: the alliances that play, the one shown lit; those who pick
// add one with + Alliance, which lists the alliances not playing yet.
async function changeTyrantRoster(action: string): Promise<void> {
  const [what, first] = action.split('|');
  if (what === 'adding') {
    workChoices.set('tyrant-adding', workChoices.get('tyrant-adding') === 'yes' ? '' : 'yes');
    closeAddPlayer();
    draw();
    return;
  }
  if (what === 'addplayer') {
    const opening = workChoices.get('tyrant-add-player') !== 'yes';
    closeAddPlayer();
    if (opening) { workChoices.set('tyrant-add-player', 'yes'); workChoices.set('tyrant-adding', ''); }
    draw();
    if (opening) focusPlayerSearch(TYRANT_ADD_SEARCH);
    return;
  }
  if (what === 'addally' || what === 'addrole') {
    workChoices.set(what === 'addally' ? 'tyrant-add-ally' : 'tyrant-add-role', first);
    workChoices.delete('tyrant-add-note');
    draw();
    return;
  }
  // The list of tags in an alliance's title: opened by its tag, closed by any other choice.
  const openTag = workChoices.get('tyrant-tag-open') ?? '';
  workChoices.set('tyrant-tag-open', what === 'tagopen' && openTag !== first ? first : '');
  if (what === 'tagopen') { draw(); return; }
  const run = tyrantRun();
  if (!run || !person) return;
  try {
    if (what === 'alliance') {
      await saveRow('rosters', { event_type_id: 'tyrant', event_date: run.battleDate, alliance_id: first, updated_by: person.userId,
        updated_at: new Date().toISOString() }, 'event_type_id,event_date,alliance_id');
      workChoices.set('tyrant-adding', '');
      await rereadTables('rosters');
    } else if (what === 'ally') {
      // The alliance of a row: someone already picked moves there in the same role (if it has room); otherwise it is only
      // the row's choice until a role is picked.
      const [, playerId, rosterId] = action.split('|');
      const held = run.members.find(one => String(one.in_game_id) === playerId);
      rememberTyrantPick(rosterId, held ? String(held.member_role) : tyrantPickChoice(run.rosters).role);
      if (!held) { workChoices.set('tyrant-ally|' + playerId, rosterId); draw(); return; }
      const roster = run.rosters.find(one => String(one.id) === rosterId);
      if (!roster || roster.id === held.roster_id) return;
      const role = String(held.member_role);
      const taken = run.members.filter(one => one.roster_id === roster.id && one.member_role === role).length;
      if (taken >= (role === 'joiner' ? COMBATANT_PLACES : FILLER_PLACES)) return;
      await saveRow('roster_members', { id: held.id, roster_id: roster.id, in_game_id: playerId, in_game_name: held.in_game_name ?? null,
        member_role: role, sort_order: taken });
      await rereadTables('roster_members');
    } else if (what === 'pick') {
      const [, role0, playerId, rosterId] = action.split('|');
      const role = role0 === 'filler' ? 'filler' : 'joiner';
      const roster = run.rosters.find(one => String(one.id) === rosterId);
      if (!roster) return;
      rememberTyrantPick(rosterId, role);
      // The 60 combatants and 40 fillers of an alliance are its limit.
      const taken = run.members.filter(one => one.roster_id === roster.id && one.member_role === role).length;
      if (taken >= (role === 'joiner' ? COMBATANT_PLACES : FILLER_PLACES)) return;
      // One alliance each: someone already picked moves to this alliance and role.
      const held = run.members.find(one => String(one.in_game_id) === playerId);
      const line = (attendanceLines.get('tyrant|' + run.battleDate) as AttendanceLine[] | undefined)?.find(one => one.player.playerId === playerId);
      await saveRow('roster_members', { ...(held ? { id: held.id } : {}), roster_id: roster.id, in_game_id: playerId,
        in_game_name: line?.player.name ?? held?.in_game_name ?? null, member_role: role, sort_order: taken });
      await rereadTables('roster_members');
    } else if (what === 'addconfirm') {
      const [, rosterId, role0] = action.split('|');
      const player = playerSearchChoice(TYRANT_ADD_SEARCH);
      const roster = run.rosters.find(one => String(one.id) === rosterId);
      if (!player || !roster) return;
      const role = role0 === 'filler' ? 'filler' : 'joiner';
      const taken = run.members.filter(one => one.roster_id === roster.id && one.member_role === role).length;
      if (taken >= (role === 'joiner' ? COMBATANT_PLACES : FILLER_PLACES)) {
        workChoices.set('tyrant-add-note', `${allianceTagOf(roster.alliance_id)} ${role === 'joiner' ? 'combatants' : 'fillers'} are full.`);
        draw();
        return;
      }
      // One alliance each: someone already picked moves to this alliance and role.
      const held = run.members.find(one => String(one.in_game_id) === player.id);
      await saveRow('roster_members', { ...(held ? { id: held.id } : {}), roster_id: roster.id, in_game_id: player.id,
        in_game_name: player.name, member_role: role, sort_order: taken });
      closeAddPlayer();
      await rereadTables('roster_members');
    } else if (what === 'remove') {
      await deleteRow('roster_members', 'id', Number(first));
      await rereadTables('roster_members');
    } else if (what === 'retag') {
      // Only the label changes: the players picked stay in that alliance (Roxanne, 11 Dec).
      const [, rosterId, allianceId] = action.split('|');
      const roster = run.rosters.find(one => String(one.id) === rosterId);
      if (!roster || roster.alliance_id === allianceId) { draw(); return; }
      await saveRow('rosters', { id: roster.id, alliance_id: allianceId, updated_by: person.userId, updated_at: new Date().toISOString() });
      await rereadTables('rosters');
    } else if (what === 'unroster') {
      // Removing an alliance removes its picks with it (roster_members cascade); those players are free to pick again.
      await deleteRow('rosters', 'id', Number(first));
      await rereadTables('rosters');
      await rereadTables('roster_members');
    }
  } catch (problem) {
    window.alert(problem instanceof Error ? problem.message : String(problem));
  }
  draw();
}

// The power of the last alliance that qualified this time, kept for the next run.
async function saveTyrantQualified(value: string): Promise<void> {
  const run = tyrantRun();
  if (!run || !person) return;
  const number = value.trim() === '' ? null : Number(value.replace(/[^0-9.]/g, '')) * (/b/i.test(value) ? 1e9 : /m/i.test(value) ? 1e6 : 1);
  if (number !== null && Number.isNaN(number)) return;
  await saveRow('event_run_alliances', { event_type_id: 'tyrant', event_date: run.battleDate, qualifying_power: number === null ? null : Math.round(number),
    updated_by: person.userId, updated_at: new Date().toISOString() }, 'event_type_id,event_date').catch(() => undefined);
  await rereadTables('event_run_alliances');
  draw();
}

function tyrantRosterControls(): string {
  const run = tyrantRun();
  if (!run) return '';
  const qualified = tyrantQualified(run.battleDate);
  // Sign-up ends two days after the run starts.
  const signUpOver = nowMinute() >= (tyrantRunNow()?.start ?? 0) + 2 * MINUTES_PER_DAY;
  const facts = qualifyingFacts(qualified.last, qualified.now, managesBattles(person), signUpOver);
  // "Answer for a player" above the Attendance card, in the row of Add (her, 15 Dec 03:37: "our add is above the table").
  const window = tyrantRunNow();
  const answerButton = window ? answerForMarkup(window.look, window.battleDate, window.day) : '';
  const answer = answerButton ? `<span class="tr-answer-for">${answerButton}</span>` : '';
  if (!managesBattles(person)) return answer ? `<div class="tr-controls">${facts}${answer}</div>` : facts;
  const adding = workChoices.get('tyrant-adding') === 'yes';
  const free = alliancesStillHere(alliances).filter(one => !run.rosters.some(roster => roster.alliance_id === one.id));
  const list = adding ? wordChoice('data-tyrant-new-alliance', 'Alliance to add', free.map(one => [one.id, one.tag] as [string, string]), '') : '';
  // Add as the site's Add (her, 11 Dec: "Add as the site's add icon, never + Alliance"); two of them, "Add player" and
  // "Add alliance" (her, 15 Dec 02:50).
  const addAlliance = adding ? `<button type="button" class="quiet-word" data-tyrant="adding"><span class="words">Cancel</span></button>`
    : `<button type="button" class="edit-button" data-tyrant="adding">${ADD_ICON}<span><span class="words">Add alliance</span>${keyHint('A')}</span></button>`;
  const addPlayer = `<button type="button" class="edit-button" data-tyrant="addplayer">${ADD_ICON}<span><span class="words">Add player</span>${keyHint('P')}</span></button>`;
  return `<div class="tr-controls">${facts}<span class="tr-adds">${addPlayer}${addPlayerPanel(run)}${addAlliance}${list}</span>${answer}</div>`;
}

// Add player (her, 15 Dec 02:50, roster3-add.js): the player by name or in-game ID, also one who has not answered (her yes,
// 15 Dec 03:02: the first run has too few answers), then the alliance (ICE lit first) and the role, Cancel / Add.
const TYRANT_ADD_SEARCH = 'tyrantadd';

// The alliance and role a pick uses, one choice for Attendance's rows and Add player (her, 16 Dec 13:44: "the alliance and
// role has to be synced"): the last one used, else ICE (or the first list) as a Combatant.
function tyrantPickChoice(rosters: Record<string, unknown>[]): { rosterId: string; role: string } {
  const last = workChoices.get('tyrant-add-ally') ?? '';
  const lists = inAllianceOrder(rosters, roster => allianceById(String(roster.alliance_id)) ??
    { id: String(roster.alliance_id), tag: String(roster.alliance_id), sortOrder: 999, isMain: false, isStateAlliance: false, mainAllianceId: null } as Alliance);
  const rosterId = rosters.some(one => String(one.id) === last) ? last
    : String(rosters.find(one => one.alliance_id === 'ice')?.id ?? lists[0]?.id ?? '');
  return { rosterId, role: workChoices.get('tyrant-add-role') === 'filler' ? 'filler' : 'joiner' };
}

function rememberTyrantPick(rosterId: string, role: string): void {
  workChoices.set('tyrant-add-ally', rosterId);
  workChoices.set('tyrant-add-role', role);
}

function addPlayerPanel(run: NonNullable<ReturnType<typeof tyrantRun>>): string {
  if (workChoices.get('tyrant-add-player') !== 'yes') return '';
  const lists = inAllianceOrder(run.rosters, roster => allianceById(String(roster.alliance_id)) ??
    { id: String(roster.alliance_id), tag: String(roster.alliance_id), sortOrder: 999, isMain: false, isStateAlliance: false, mainAllianceId: null } as Alliance);
  const { rosterId, role } = tyrantPickChoice(run.rosters);
  const pick = (words: string, on: boolean, action: string) =>
    `<button type="button" class="tr-pick${on ? ' on' : ''}" aria-pressed="${on}" data-tyrant="${escapeForPage(action)}">${escapeForPage(words)}</button>`;
  return '<div class="add-panel"><p class="add-label">Player</p>' +
    playerSearchField({ key: TYRANT_ADD_SEARCH, shown: null, placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
    '<p class="add-label">Alliance</p><span class="tr-group">' +
    lists.map(roster => pick(allianceTagOf(roster.alliance_id), String(roster.id) === rosterId, 'addally|' + String(roster.id))).join('') + '</span>' +
    `<p class="add-label">Role</p><span class="tr-group">${pick('Combatant', role === 'joiner', 'addrole|joiner')}${pick('Filler', role === 'filler', 'addrole|filler')}</span>` +
    (workChoices.get('tyrant-add-note') ? `<p class="add-note">${escapeForPage(workChoices.get('tyrant-add-note') ?? '')}</p>` : '') +
    '<span class="add-actions"><button type="button" class="quiet-word" data-tyrant="addplayer"><span class="words">Cancel</span></button>' +
    `<button type="button" class="edit-button" data-tyrant="addconfirm|${escapeForPage(rosterId)}|${role}"><span><span class="words">Add</span></span></button></span></div>`;
}

// The alliance and role picked stay for the next player added (her, 16 Dec 13:18: "they stay the same as the last one").
function closeAddPlayer(): void {
  workChoices.delete('tyrant-add-player');
  workChoices.delete('tyrant-add-note');
  forgetPlayerSearch(TYRANT_ADD_SEARCH);
}

// SvS's Attendance: the castle being asked about, or the last one until the next Matchmaking.
function attendanceMarkup(): string {
  const castle = svsCastle() ?? previousSvsCastle();
  if (!castle) return '<div class="work-page inv inset att"><p class="empty">Attendance opens on the first day of preparation.</p></div>';
  const sort = (workChoices.get('attendance-sort') || 'times') as AttendanceSort;
  // Answering for a player is for the castle being asked about, not the last one.
  const current = svsCastle();
  return attendancePage({ lines: attendanceOf('svs', castle.battleDate), sort, startUtc: SVS_WINDOW.startUtc,
    answerFor: current ? answerForMarkup(SVS_WINDOW, current.battleDate, current.day) : undefined });
}

// "Save for which accounts?": put over the page (outside the part that is drawn again, so
// what was typed stays): accounts are ticked, then Save; Cancel or a tap beside it closes it.
function askWhichAccount(waiting: { formName: string; key: string; values: FormData }): void {
  pendingAccountSave = waiting;
  document.querySelector('.account-question')?.remove();
  const holder = document.createElement('div');
  holder.className = 'account-question';
  holder.innerHTML = accountQuestion(myGameAccounts().map(barAccountOf));
  document.body.appendChild(holder);
}

function answerWhichAccount(target: HTMLElement): boolean {
  const choice = target.closest<HTMLElement>('.account-question [data-save-for]');
  if (!choice) return false;
  const answer = choice.dataset.saveFor as string;
  // A tap inside the question but not on a button does nothing.
  if (answer === 'cancel' && target.closest('.leave-prompt-box') && !target.closest('button')) return true;
  const question = document.querySelector('.account-question');
  if (answer !== 'cancel' && answer !== 'save') {
    // An account is ticked or unticked in place; Save lights once one is ticked.
    const picked = !choice.classList.contains('picked');
    choice.classList.toggle('picked', picked);
    choice.setAttribute('aria-pressed', String(picked));
    const save = question?.querySelector<HTMLButtonElement>('[data-save-for="save"]');
    if (save) save.disabled = !question?.querySelector('.picked');
    return true;
  }
  const ids = Array.from(question?.querySelectorAll<HTMLElement>('.picked') ?? []).map(one => one.dataset.saveFor as string);
  const waiting = pendingAccountSave;
  pendingAccountSave = null;
  question?.remove();
  if (!waiting || !person || answer === 'cancel' || ids.length === 0) return true;
  submitWorkingForm(waiting.formName, waiting.key, waiting.values, person.userId, ids);
  return true;
}

function handleSubmits(event: SubmitEvent): void {
  const form = (event.target as HTMLElement | null)?.closest<HTMLFormElement>('form[data-form]');
  if (!form || !person) return;
  event.preventDefault();
  // A Foundry result's member rows are kept as one list in its details; a row with no name is left out.
  if (form.id === FOUNDRY_RESULT_FORM_ID) {
    const field = (row: HTMLElement, name: string) => (row.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value ?? '').trim();
    const members = Array.from(form.querySelectorAll<HTMLElement>('.fb-member')).map(row => ({
      name: field(row, 'member_name'), id: field(row, 'member_id'), avatar: field(row, 'member_avatar'), points: field(row, 'member_points')
    })).filter(one => one.name);
    let kept = form.querySelector<HTMLInputElement>('input[name="detail_members"]');
    if (!kept) {
      kept = document.createElement('input');
      kept.type = 'hidden';
      kept.name = 'detail_members';
      form.appendChild(kept);
    }
    kept.value = members.length ? JSON.stringify(members) : '';
  }
  // Showdown's winners follow its points as they are saved.
  if (form.id === SHOWDOWN_RESULT_FORM_ID) updateShowdownForm(form, 'showdown');
  const values = new FormData(form);
  const text = (name: string) => String(values.get(name) ?? '').trim();
  const message = form.querySelector<HTMLElement>('[data-form-message]');
  // A required pick shown as words has no browser check of its own.
  const missingPick = Array.from(form.querySelectorAll<HTMLInputElement>('input[type="hidden"][data-required]'))
    .find(one => !one.value);
  if (missingPick) {
    if (message) message.textContent = missingPick.closest('.time-field')
      ? `Type the time under ${missingPick.dataset.required}.` : `Pick one under ${missingPick.dataset.required}.`;
    return;
  }
  const signedIn = person;
  if (WORKING_FORMS.includes(form.dataset.form ?? '')) {
    const formName = form.dataset.form as string;
    // An event's answer is for one account: with alts the player says which; with only a
    // main (farms do not answer) it is the main's.
    if (formName === 'availability' && myGameAccounts().length > 1) {
      askWhichAccount({ formName, key: form.dataset.key ?? '', values });
      return;
    }
    submitWorkingForm(formName, form.dataset.key ?? '', values, signedIn.userId);
    return;
  }
  if (form.dataset.form?.startsWith('edit-')) {
    let save: Promise<void>;
    try {
      save = saveEdit(form.dataset.form, form.dataset.key ?? '', text, values, signedIn.userId);
    } catch (problem) {
      save = Promise.reject(problem);
    }
    for (const button of Array.from(form.querySelectorAll('button'))) button.disabled = true;
    save.then(async () => { view.editing = null; await reloadAfterEdit(form.dataset.form as string); })
      .catch(problem => {
        for (const button of Array.from(form.querySelectorAll('button'))) button.disabled = false;
        if (message) message.textContent = problem instanceof Error ? problem.message : String(problem);
      });
    return;
  }
}

// ---------------------------------------------------------------------------
// The player's own details: every pick saved at once, every typed value when its
// field is left (or Enter is pressed). The rules are the old registration forms'.
// ---------------------------------------------------------------------------

// The parts of the player's page that are saved with their own Save button: the skill
// levels of the Exalted troops, an account being added, and what each account is.
const PLAYER_PARTS = ['troops', 'listed', 'kinds', 'foundry', 'person'];

// What each part of the page changes. Name, power, alliance, troops and heroes come
// from the game; the player sets only the skill levels of Exalted troops, and the ID and
// kind of an account being added.
function partColumns(part: string): string[] {
  if (part === 'listed') return ['kind', 'in_game_id'];
  if (part === 'kinds') return allMyAccounts().map(row => 'kind:' + String(row.id));
  if (part === 'foundry') return ['foundry_power'];
  if (part === 'person') return PERSON_COLUMNS;
  return TROOP_KINDS.map(([kind]) => kind + '_skill_level');
}

// The game's data and the skill levels of the person's accounts: read once their accounts
// are known, and again whenever their IDs change (an account added). The state's boards
// are read with them, the first time.
function readGameDataOfMyAccounts(): void {
  if (!rowsOf('game_accounts')) return;
  const ids = allMyAccounts().map(one => String(one.in_game_id ?? '')).filter(Boolean);
  const key = ids.join(',');
  if (key === gameReadFor) return;
  const first = gameReadFor === '';
  gameReadFor = key;
  void rereadGameData(ids, first);
}

// Reads an account again every minute while its refresh is on its way, 15 times at most
// (the database goes back to asking hourly after 10 minutes). An account shown as
// Updating when the page opens is watched the same way, once per page load.
const refreshWatches = new Map<string, number>();

function watchRefresh(id: string): void {
  if (refreshWatches.has(id)) return;
  refreshWatches.set(id, 15);
  const look = (): void => {
    window.setTimeout(() => {
      void rereadGameData([id], false, false).then(() => {
        const left = (refreshWatches.get(id) ?? 1) - 1;
        if (gameReads.get(id)?.asked && left > 0) { refreshWatches.set(id, left); look(); }
      });
    }, 60000);
  };
  look();
}

// withRosters false skips the rosters (all of them, the largest read), for the minute
// checks while a refresh is on its way, which only wait for the player's own read.
// The rosters come on their own, in the background: the page is drawn as soon as the
// players' own reads are in, and again when the rosters arrive, so nothing waits on them.
async function rereadGameData(ids: string[], withState = false, withRosters = true): Promise<void> {
  // The profile is shown at once from what this device kept of these accounts' last read, then from the fresh read
  // (Roxanne, 10 Dec: not "Reading from the game" on every reload).
  const keptKey = 'game:' + ids.slice().sort().join(',');
  if (ids.some(id => !ownReads.has(id))) {
    const keptGame = keptRead<{ players: Row[]; skills: Row[]; kept: Row[]; states: Row[] | null }>(keptKey);
    if (keptGame) { useGameReads(ids, keptGame.players, keptGame.skills, keptGame.kept, keptGame.states); draw(); }
  }
  if (withRosters || !rostersRead) {
    void readGameRosters().then(rosters => {
      rosterEntries = rosterEntriesOf(rosters);
      rostersRead = true;
      layRostersOver(ids);
      draw();
    }).catch(() => undefined);
  }
  const [players, skills, kept, states] = await Promise.all([
    readGamePlayers(ids).catch(() => [] as Row[]),
    readSkillLevels(ids).catch(() => [] as Row[]),
    readPlayerAlliances(ids).catch(() => [] as Row[]),
    // The state's ranks with the first read, and again whenever an account's are missing: a first ask that failed
    // (the sign-in not ready yet) never left a profile without them for good (Roxanne, 10 Dec: only the Labyrinth showed).
    withState || ids.some(id => !stateBoards.get(id) || Object.keys(stateBoards.get(id) ?? {}).length === 0)
      ? readStateRanks(ids).catch(() => null) : Promise.resolve(null)
  ]);
  // A newly linked account in this state makes them a player of it: the site loads again with what players see.
  if (person && !person.isStateMember && players.length && await isStateMemberNow().catch(() => false)) {
    window.location.reload();
    return;
  }
  useGameReads(ids, players, skills, kept, states);
  if (players.length) keepRead(keptKey, { players, skills, kept, states });
  draw();
  for (const id of ids) if (gameReads.get(id)?.asked) watchRefresh(id);
}

// The accounts' game reads put in place, fresh or as this device kept them.
function useGameReads(ids: string[], players: Row[], skills: Row[], kept: Row[], states: Row[] | null): void {
  for (const row of players) ownReads.set(String(row.player_id), gameReadOf(row));
  layRostersOver(ids);
  for (const row of skills) skillLevels.set(String(row.player_id), row);
  for (const row of kept) playerAlliances.set(String(row.player_id), row);
  // Each player's boards are replaced as a whole, so a board they dropped off goes.
  if (states) for (const [id, boards] of stateBoardsOf(states)) stateBoards.set(id, boards);
}

// Each player as shown: their own read, with what the newer roster says laid over it.
const ownReads = new Map<string, GameRead | null>();
function layRostersOver(ids: string[]): void {
  for (const id of ids) {
    const game = withRoster(ownReads.get(id) ?? null, rosterEntries.get(id));
    if (game) gameReads.set(id, game);
  }
}

// An account's skill levels as saved: null for a troop type never set.
function skillsOf(id: string): SkillLevels {
  const row = skillLevels.get(id);
  const levels: SkillLevels = {};
  for (const [kind] of TROOP_KINDS) levels[kind] = row?.[kind] === null || row?.[kind] === undefined ? null : Number(row[kind]);
  return levels;
}

// Whether an account's Exalted troops need a look: their skill levels were never set or
// not changed for over a month, and one of them is under Lvl. 3. Then "Update skill
// level" on their page carries a red dot.
function skillsNeedALook(row: Row): boolean {
  const id = String(row.in_game_id ?? '');
  const game = gameReads.get(id);
  if (!game) return false;
  const levels = skillsOf(id);
  const exalted = TROOP_KINDS.filter(([kind]) => (game.troops[kind]?.tier ?? 0) >= 12);
  if (!exalted.some(([kind]) => Number(levels[kind] ?? 0) < 3)) return false;
  const updated = Date.parse(String(skillLevels.get(id)?.updated_at ?? ''));
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  return Number.isNaN(updated) || updated < monthAgo.getTime();
}

// The person's game accounts they can be on: the main first, then the alts, each in the
// order they were added (the table is read the first time it is needed). Farms are kept
// in the same table but belong to the main; they are not accounts to switch to.
function myGameAccounts(): Row[] {
  const order = (row: Row) => row.kind === 'main' ? 0 : 1;
  return (rowsOf('game_accounts') ?? []).filter(one => one.owner_id === person?.userId && one.kind !== 'farm')
    .sort((left, right) => order(left) - order(right) ||
      Number(left.sort_order ?? 0) - Number(right.sort_order ?? 0) || Number(left.id) - Number(right.id));
}

function openGameAccountId(): number | 'new' {
  if (openGameAccount === 'new') return 'new';
  const accounts = myGameAccounts();
  const open = accounts.find(one => one.id === openGameAccount) ?? accounts[0];
  return open ? Number(open.id) : 'new';
}

// The saved row of the account the player is on; null before their first account.
function myAccountRow(): Row | null {
  const openId = openGameAccountId();
  return openId === 'new' ? null : myGameAccounts().find(one => Number(one.id) === openId) ?? null;
}

// All the person's accounts: the main, the alts, then the farms, each in the order they
// were added.
function allMyAccounts(): Row[] {
  const farms = (rowsOf('game_accounts') ?? []).filter(one => one.owner_id === person?.userId && one.kind === 'farm')
    .sort((left, right) => Number(left.id) - Number(right.id));
  return myGameAccounts().concat(farms);
}

function openListedRow(): Row | null {
  return typeof openListed === 'number' ? allMyAccounts().find(one => Number(one.id) === openListed) ?? null : null;
}

// An account's picture and name as the game has them, for the photo bar, the top bar and
// the menu under the name.
function barAccountOf(row: Row): BarAccount {
  const game = gameReads.get(String(row.in_game_id ?? ''));
  return {
    row, avatar: game?.avatar ?? null, name: game?.name ?? '',
    colour: accountColour(alliances.find(one => one.id === allianceIdOfAccount(row)), alliancesStillHere(alliances))
  };
}

// The event planning is seen by admins and by a person with an account of at least 100M power and furnace level 30
// (her, 13 Dec: "if they're not 100 million, then they cannot see any of the planning. And furnace 30"). Until their
// accounts' game data has been read, nothing is hidden.
// A player of the state who does not see the planning.
function limitedView(): boolean {
  return !seesAsGuest(person) && !seesPlanning();
}
function seesPlanning(): boolean {
  if (!person || isAdmin(person)) return true;
  const mine = (rowsOf('game_accounts') ?? []).filter(one => one.owner_id === person?.userId);
  return seesPlanningWith(mine.map(one => gameReads.get(String(one.in_game_id ?? ''))));
}

// An alt has at least 500M power; under it an account is a farm, whatever was picked (her, 13 Dec: "under 500
// millions, they cannot be alt. Those are farms").
const ALT_MIN_POWER = 500_000_000;
const ALT_TOO_SMALL = 'An alt has at least 500M power.';
// A main the same (her, 13 Dec: "It's automatically a farm. She only has a farm. That's not a main account").
const MAIN_TOO_SMALL = 'A main has at least 500M power.';
function tooSmallForAlt(power: number | null | undefined): boolean {
  return typeof power === 'number' && power < ALT_MIN_POWER;
}
function powerOfAccount(row: Row): number | null {
  return gameReads.get(String(row.in_game_id ?? ''))?.power ?? null;
}

// The account shown on the player's page: a farm opened from the photo bar, otherwise
// the account the player is on.
function shownAccountRow(): Row | null {
  return openListedRow() ?? myAccountRow();
}

// Whether the troops were open for editing the last time the page was drawn.
// While setting the skill levels: the Exalted troop tapped last.
let pickedTroop: TroopKind | null = null;

function profileOptions(): ProfileOptions | null {
  const row = person && openListed !== 'new' ? shownAccountRow() : null;
  if (!row) return null;
  const id = String(row.in_game_id ?? '');
  const own = row.kind !== 'farm';
  const editingTroops = own && playerEditing.has('troops');
  if (!editingTroops) pickedTroop = null;
  const skillDraft: SkillLevels = {};
  for (const [kind] of TROOP_KINDS) {
    const value = draftValue(kind + '_skill_level', 'troops');
    skillDraft[kind] = value === null || value === undefined ? null : Number(value);
  }
  return {
    account: row, game: gameReads.get(id) ?? null, countedIn: countedInOf(id), move: moveOf(id),
    nowIn: allianceOnProfile(id, gameReads.get(id) ?? null).nowIn, setting: allianceOnProfile(id, gameReads.get(id) ?? null).setting, stateBoards: stateBoards.get(id) ?? {},
    alliances: alliancesStillHere(alliances), homeState: Number(STATE_NUMBER), now: Date.now(),
    others: allMyAccounts().filter(one => one.id !== row.id).map(barAccountOf),
    kindsEditing: playerEditing.has('kinds') ? {
      // The main stays out of the list (owner, 25 Nov): another character becomes the main
      // by picking Main on it and saving, and then that one leaves the list instead.
      accounts: allMyAccounts().filter(one => one.kind !== 'main').map(barAccountOf),
      kinds: Object.fromEntries(allMyAccounts().map(one => [String(one.id), String(draftValue('kind:' + String(one.id), 'kinds'))])),
      changed: partHasChanges('kinds'), picked: pickedCharacter, removing: removingCharacter
    } : null,
    ownAccount: own, skills: skillsOf(id), skillDraft,
    editingTroops: editingTroops, pickedTroop,
    troopsChanged: partHasChanges('troops') || levelsToConfirm('troops'),
    skillsDue: own && skillsNeedALook(row), labyrinthOpen, arenaOpen, closedParts: Array.from(closedProfileParts),
    foundryEditing: own && playerEditing.has('foundry') ? {
      typed: foundryText(draftValue('foundry_power', 'foundry')), changed: partHasChanges('foundry')
    } : null,
    personEditing: own && playerEditing.has('person') ? {
      values: Object.fromEntries(PERSON_COLUMNS.map(column => [column, draftValue(column, 'person')])) as unknown as PersonDetails,
      changed: partHasChanges('person'), openPick: personPickOpen,
      birthdayPart: playerDraft.birthday_part ? String(playerDraft.birthday_part) : null
    } : null,
    foundryDue: own && foundryNeedsALook(row)
  };
}

// The alliance the site counts an account in, as the game writes its tag; null until the
// site has one.
function countedInOf(id: string): AllianceMove['from'] | null {
  const kept = playerAlliances.get(id);
  if (!kept) return null;
  return { tag: kept.alliance_tag ? String(kept.alliance_tag) : null, state: kept.state_number === null || kept.state_number === undefined ? null : Number(kept.state_number) };
}

// A move under way for an account: where the site counts it and where the game shows it
// now, while the 24 hours are counting. It shows only once the account has been in the
// new alliance for 2 hours, so short hops never show, and not while it is dismissed (3
// days). Null otherwise.
const MOVE_SHOWN_AFTER = 2 * 3600000;
function moveOf(id: string): AllianceMove | null {
  const kept = playerAlliances.get(id);
  // One an R4 set holds: there is nothing to confirm.
  if (kept?.set_by) return null;
  if (!kept?.moving_since || Date.now() - Date.parse(String(kept.moving_since)) < MOVE_SHOWN_AFTER) return null;
  if (kept.dismissed_until && Date.parse(String(kept.dismissed_until)) > Date.now()) return null;
  const tagOf = (value: unknown) => value ? String(value) : null;
  const stateOf = (value: unknown) => value === null || value === undefined ? null : Number(value);
  return {
    from: { tag: tagOf(kept.alliance_tag), state: stateOf(kept.state_number) },
    to: { tag: tagOf(kept.moving_tag), state: stateOf(kept.moving_state) }
  };
}

// The way to add an account: from "Add account" in the menu, and as the page itself
// before the person's first account.
function addOptions(): AddOptions | null {
  if (!person || !rowsOf('game_accounts')) return null;
  const first = myGameAccounts().length === 0;
  if (openListed !== 'new' && !first) return null;
  return {
    draft: { kind: savedOf('listed', 'kind'), ...listedDraft }, lookUp, alliances: alliancesStillHere(alliances),
    homeState: Number(STATE_NUMBER), first, changed: partHasChanges('listed')
  };
}

function draftFor(part: string): Row {
  return part === 'listed' ? listedDraft : part === 'kinds' ? kindsDraft : playerDraft;
}

// A part's saved value. The very first account is the main; a new one after it starts as
// an alt until the player picks otherwise.
function savedOf(part: string, column: string): unknown {
  if (part === 'listed') return column === 'kind' ? (lookUp.kind === 'found' && tooSmallForAlt(lookUp.game.power) ? 'farm'
    : myGameAccounts().length === 0 ? 'main' : 'alt') : null;
  if (part === 'kinds') return allMyAccounts().find(row => 'kind:' + String(row.id) === column)?.kind ?? null;
  return savedValue(column);
}

// An account's name for a page: what the game said, else the rosters', else its ID.
function accountNameOf(row: Row): string {
  const id = String(row.in_game_id ?? '');
  return barAccountOf(row).name || String(rosterEntries.get(id)?.member.nick_name ?? '') || id;
}

// Puts the player on one of their game accounts, here and on every other page: its
// alliance becomes their alliance, and the choice is kept for their next visit.
function setActiveAccount(id: number | 'new' | null): void {
  openGameAccount = id;
  const row = typeof id === 'number' ? myGameAccounts().find(one => Number(one.id) === id) : undefined;
  const allianceId = row ? allianceIdOfAccount(row) : null;
  if (allianceId) view.myAllianceId = allianceId;
  rememberChoices();
}

function setAccountMenu(open: boolean): void {
  const wrap = document.querySelector<HTMLElement>('.account-menu-wrap');
  if (!wrap) return;
  wrap.classList.toggle('open', open);
  wrap.querySelector('[data-account-menu]')?.setAttribute('aria-expanded', String(open));
}

function signedOut(): void {
  person = null;
  keepReadsFor(null);
  openGameAccount = null;
  activeAllianceApplied = false;
  view.openPage = 'calendar';
  rememberChoices();
  draw();
}

// A saved value of the account the player is on: its skill levels are kept per in-game ID.
function savedValue(column: string): unknown {
  const row = myAccountRow();
  if (column.endsWith('_skill_level')) return skillsOf(String(row?.in_game_id ?? ''))[column.replace('_skill_level', '') as TroopKind] ?? null;
  return row?.[column] ?? null;
}

function sameValue(left: unknown, right: unknown): boolean {
  const plain = (value: unknown) => value === null || value === undefined || value === '' ? ''
    : typeof value === 'object' ? JSON.stringify(value) : String(value);
  return plain(left) === plain(right);
}

function partHasChanges(part: string): boolean {
  const draft = draftFor(part);
  return partColumns(part).some(column => column in draft && !sameValue(draft[column], savedOf(part, column)));
}

function draftValue(column: string, part: string): unknown {
  const draft = draftFor(part);
  return column in draft ? draft[column] : savedOf(part, column);
}

function dropDraft(part: string): void {
  const draft = draftFor(part);
  for (const column of partColumns(part)) delete draft[column];
}

function showPlayerNote(field: string, message: string): void {
  const note = document.querySelector<HTMLElement>(`[data-note-for="${field}"]`);
  if (note) { note.textContent = message; note.classList.toggle('problem', Boolean(message)); }
  document.querySelector(`[data-player-field="${field}"]`)?.classList.toggle('has-problem', Boolean(message));
}

// Lights or dims a part's Save button to match whether it has changes, without
// redrawing the page, so typing keeps its place.
function refreshSaveButton(part: string): void {
  const button = document.querySelector<HTMLButtonElement>(`[data-player-save="${part}"]`);
  if (button) button.disabled = !(partHasChanges(part) || levelsToConfirm(part)) || (part === 'listed' && lookUp.kind !== 'found');
}

// Out-of-date skill levels can be saved as they are, to confirm they are still right:
// Save is lit for them without changes (leaving without saving does not ask).
function levelsToConfirm(part: string): boolean {
  const row = myAccountRow();
  return part === 'troops' && row !== null && row.kind !== 'farm' && skillsNeedALook(row);
}

// The site's alliance for what the game says: one of ours only when the chief is in our
// state.
function siteAllianceIdOf(game: GameRead | null): string | null {
  if (!game?.allianceTag || game.state !== Number(STATE_NUMBER)) return null;
  return alliancesStillHere(alliances).find(one => one.tag === game.allianceTag)?.id ?? null;
}

// An account's alliance: the one the site keeps for it (a move counts after 24 hours
// there, or once confirmed), or, before that is known, where the game shows it. Null
// before it is read, or when it is in none of ours.
function allianceIdOfAccount(row: Row): string | null {
  const id = String(row.in_game_id ?? '');
  const kept = playerAlliances.get(id);
  if (kept) {
    if (Number(kept.state_number) !== Number(STATE_NUMBER) || !kept.alliance_tag) return null;
    return alliancesStillHere(alliances).find(one => one.tag === kept.alliance_tag)?.id ?? null;
  }
  return siteAllianceIdOf(gameReads.get(id) ?? null);
}

async function savePlayerPart(part: string): Promise<boolean> {
  if (!person || !(partHasChanges(part) || levelsToConfirm(part))) return true;
  return part === 'troops' ? saveSkillLevels() : part === 'kinds' ? saveAccountKinds() : part === 'foundry' ? saveFoundryPower() : part === 'person' ? savePersonDetails() : saveNewAccount();
}

// The player's own details (the Player section): saved on the character they are on.
const PERSON_COLUMNS = ['time_zone', 'birthday', 'languages', 'preferred_times'];
async function savePersonDetails(): Promise<boolean> {
  const row = myAccountRow();
  if (!person || !row) return false;
  const fields = Object.fromEntries(PERSON_COLUMNS.map(column => [column, draftValue(column, 'person') ?? null]));
  try {
    Object.assign(row, await saveGameAccount(Number(row.id), person.userId, String(row.kind) as 'main' | 'alt' | 'farm', fields));
  } catch (problem) {
    showPlayerNote('person', problem instanceof Error ? problem.message : String(problem));
    return false;
  }
  dropDraft('person');
  playerEditing.delete('person');
  personPickOpen = null;
  return true;
}

// The Player form's picks and sliders (Roxanne, 10 Dec: the site's own dropdown, sliding bars in half hours).
// Returns true when the click was the form's.
function personFormClick(target: HTMLElement): boolean {
  const pickButton = target.closest<HTMLElement>('[data-person-pick]');
  if (pickButton) {
    const field = pickButton.dataset.personPick as string;
    personPickOpen = personPickOpen === field ? null : field;
    draw();
    return true;
  }
  const choose = target.closest<HTMLElement>('[data-person-choose]');
  if (choose) {
    const [field, value] = (choose.dataset.personChoose as string).split('|');
    if (field === 'time_zone') playerDraft.time_zone = value;
    if (field.startsWith('birthday.')) {
      // A day or month picked alone waits for the other one (kept beside the draft until then).
      const kept = /^(\d\d)?-(\d\d)?$/.exec(String(draftValue('birthday', 'person') ?? playerDraft.birthday_part ?? ''));
      const month = field === 'birthday.month' ? value : kept?.[1] ?? '';
      const day = field === 'birthday.day' ? value : kept?.[2] ?? '';
      playerDraft.birthday = month && day ? `${month}-${day}` : null;
      playerDraft.birthday_part = month && day ? null : `${month}-${day}`;
    }
    // An hour picked for a range (weekdays.can.0 = weekdays' can-play from): kept in order, from never after until.
    const hourField = /^(weekdays|weekend)\.(can|ideal)\.([01])$/.exec(field);
    if (hourField) {
      const [, kind, range, side] = hourField;
      const times = JSON.parse(JSON.stringify(draftValue('preferred_times', 'person') ?? {})) as Record<string, Record<string, [number, number]>>;
      for (const one of ['weekdays', 'weekend']) times[one] = { can: times[one]?.can ?? [18, 23], ideal: times[one]?.ideal ?? [19, 22] };
      const pair = times[kind][range];
      pair[Number(side)] = Number(value);
      if (pair[0] > pair[1]) pair[side === '0' ? 1 : 0] = Number(value);
      playerDraft.preferred_times = times;
    }
    if (field === 'languages') {
      // Many languages can be picked: the list stays open, each one switches on and off.
      const now = (draftValue('languages', 'person') as string[] | null) ?? [];
      const next = now.includes(value) ? now.filter(one => one !== value) : [...now, value];
      playerDraft.languages = next.length ? next : null;
    } else personPickOpen = null;
    draw();
    return true;
  }
  // A click anywhere else closes an open list.
  if (personPickOpen && !target.closest('.person-pick')) { personPickOpen = null; draw(); }
  return false;
}

// The foundry power of the character the player is on, with when it was set, so the page
// knows when it is out of date.
async function saveFoundryPower(): Promise<boolean> {
  const row = myAccountRow();
  if (!person || !row) return false;
  const fields = { foundry_power: playerDraft.foundry_power ?? null, foundry_power_updated_at: new Date().toISOString() };
  try {
    Object.assign(row, await saveGameAccount(Number(row.id), person.userId, String(row.kind) as 'main' | 'alt' | 'farm', fields));
  } catch (problem) {
    showPlayerNote('foundry_power', problem instanceof Error ? problem.message : String(problem));
    return false;
  }
  dropDraft('foundry');
  playerEditing.delete('foundry');
  return true;
}

// Foundry power is out of date once a new Foundry Battle registration opens after it was
// set, because that is when players can check it in the game (owner, 25 Nov: "I want it
// when registration opens because that's when they can check"). Registration is the
// state Foundry Battle's third and fourth days (phase ph6).
const FOUNDRY_REGISTRATION_FIRST_DAY = 3;
function lastFoundryRegistrationStart(): number | null {
  const today = todayNumber();
  let latest: number | null = null;
  for (const run of runsBetween(today - 21, today)) {
    if (run.eventTypeId !== 'foundry' || run.allianceIds.length) continue;
    const opens = run.startMinute + (FOUNDRY_REGISTRATION_FIRST_DAY - 1) * MINUTES_PER_DAY;
    if (opens <= nowMinute() && (latest === null || opens > latest)) latest = opens;
  }
  return latest;
}
function foundryNeedsALook(row: Row): boolean {
  if (!row.foundry_power) return false;
  const updated = Date.parse(String(row.foundry_power_updated_at ?? ''));
  if (Number.isNaN(updated)) return true;
  const opens = lastFoundryRegistrationStart();
  return opens !== null && updated < opens * 60000;
}

// What each account is, saved together. The account the player is on stays theirs unless
// it became a farm (farms are not accounts to be on): then they are put on their main.
async function saveAccountKinds(): Promise<boolean> {
  const kinds: Record<string, string> = {};
  for (const row of allMyAccounts()) {
    const column = 'kind:' + String(row.id);
    if (column in kindsDraft && !sameValue(kindsDraft[column], row.kind)) kinds[String(row.id)] = String(kindsDraft[column]);
  }
  // "The main" is where the player is when nothing is picked: pinned to the account they
  // are on first, so a new main does not move them.
  const onId = openGameAccountId();
  try {
    await setGameAccountKinds(kinds);
  } catch (problem) {
    showPlayerNote('kinds', problem instanceof Error ? problem.message : String(problem));
    return false;
  }
  if (typeof onId === 'number') openGameAccount = onId;
  for (const row of tableRows.get('game_accounts') ?? []) {
    const kind = kinds[String(row.id)];
    if (kind) row.kind = kind;
  }
  dropDraft('kinds');
  playerEditing.delete('kinds');
  const onRow = typeof openGameAccount === 'number' ? allMyAccounts().find(one => Number(one.id) === openGameAccount) : undefined;
  if (onRow?.kind === 'farm') {
    const main = myGameAccounts().find(one => one.kind === 'main');
    setActiveAccount(main ? Number(main.id) : null);
  }
  return true;
}

// A new account needs an ID the game knows and that is not already one of theirs. What
// the game says comes with it; the database keeps it in step from then on.
async function saveNewAccount(): Promise<boolean> {
  const found = lookUp.kind === 'found' ? lookUp.game : null;
  if (!person || !found) return false;
  const userId = person.userId;
  const picked = String(draftValue('kind', 'listed')) as 'main' | 'alt' | 'farm';
  const kind = picked !== 'farm' && tooSmallForAlt(found.power) ? 'farm' : picked;
  // Only the link to the game's account is kept; its name, power and alliance stay in
  // the game data.
  const fields: Row = { kind, in_game_id: String(listedDraft.in_game_id) };
  const rows = tableRows.get('game_accounts');
  // There is always one main: making the new account the main makes the old main an alt,
  // first, so the two are never both the main.
  const oldMain = kind === 'main' ? myGameAccounts().find(one => one.kind === 'main') ?? null : null;
  let row: Row;
  try {
    const oldMainKind = oldMain && tooSmallForAlt(powerOfAccount(oldMain)) ? 'farm' : 'alt';
    if (oldMain) Object.assign(oldMain, await saveGameAccount(Number(oldMain.id), userId, oldMainKind, { kind: oldMainKind }));
    try {
      row = await saveGameAccount(null, userId, kind, fields);
    } catch (problem) {
      // The old main goes back to being the main if the new one could not be saved.
      if (oldMain) Object.assign(oldMain, await saveGameAccount(Number(oldMain.id), userId, 'main', { kind: 'main' }).catch(() => oldMain));
      throw problem;
    }
  } catch (problem) {
    if (problem instanceof IdTaken) { linkRequest.offer(String(listedDraft.in_game_id)); draw(); return false; }
    showPlayerNote('in_game_id', problem instanceof Error ? problem.message : String(problem));
    return false;
  }
  if (rows) rows.push(row);
  gameReads.set(String(row.in_game_id), found);
  dropDraft('listed');
  playerEditing.delete('listed');
  lookUp = { kind: 'none' };
  openListed = null;
  // A new main or alt becomes the account the player is on; a new farm leaves them where
  // they were.
  if (kind !== 'farm') setActiveAccount(Number(row.id));
  return true;
}

// The skill levels of the Exalted troops, kept per in-game ID, saved together.
async function saveSkillLevels(): Promise<boolean> {
  const row = myAccountRow();
  const id = String(row?.in_game_id ?? '');
  const levels = skillsOf(id);
  // Out of date: every Exalted troop's level is saved, changed or not, so the date moves on
  // and the red dot goes.
  const confirm = row ? skillsNeedALook(row) : false;
  const game = gameReads.get(id);
  try {
    for (const [kind] of TROOP_KINDS) {
      const column = kind + '_skill_level';
      const exalted = (game?.troops[kind]?.tier ?? 0) >= 12;
      const changed = column in playerDraft && !sameValue(playerDraft[column], levels[kind]);
      if (!changed && !(confirm && exalted)) continue;
      const value = changed ? playerDraft[column] : levels[kind];
      const level = value === null || value === undefined ? null : Number(value);
      await setSkillLevel(id, kind, level);
      skillLevels.set(id, { ...(skillLevels.get(id) ?? { player_id: id }), [kind]: level, updated_at: new Date().toISOString() });
    }
  } catch (problem) {
    showPlayerNote('troops', problem instanceof Error ? problem.message : String(problem));
    return false;
  }
  dropDraft('troops');
  playerEditing.delete('troops');
  return true;
}

// Leaving parts that have changes asks first: Save stores them, Cancel drops them, and
// either way the player then goes where they were going.
function leaveParts(parts: string[], then: () => void): void {
  const withChanges = parts.filter(partHasChanges);
  if (withChanges.length === 0) { then(); return; }
  pendingLeave = { parts: withChanges, then };
  draw();
}

async function answerLeave(answer: string): Promise<void> {
  const leave = pendingLeave;
  pendingLeave = null;
  if (!leave || answer === 'stay') { draw(); return; }
  if (answer === 'save') {
    for (const part of leave.parts) {
      if (!(await savePlayerPart(part))) { draw(); return; }
    }
  } else {
    for (const part of leave.parts) dropDraft(part);
  }
  leave.then();
}

// Whatever was open on the player's page closes: the skill levels, an account being
// added.
function closePlayerParts(): void {
  for (const part of PLAYER_PARTS) dropDraft(part);
  playerEditing.clear();
  lookUp = { kind: 'none' };
}

function handlePlayerPicks(target: HTMLElement): boolean {
  const leaveAnswer = target.closest<HTMLElement>('[data-leave-answer]');
  if (leaveAnswer) {
    // A tap inside the question but not on a button does nothing.
    if (leaveAnswer.dataset.leaveAnswer === 'stay' && target.closest('.leave-prompt-box')) return true;
    void answerLeave(leaveAnswer.dataset.leaveAnswer as string);
    return true;
  }
  const saveButton = target.closest<HTMLButtonElement>('[data-player-save]');
  if (saveButton) {
    saveButton.disabled = true;
    void savePlayerPart(saveButton.dataset.playerSave as string).then(saved => {
      if (saved) draw(); else refreshSaveButton(saveButton.dataset.playerSave as string);
    });
    return true;
  }
  const accountButton = target.closest<HTMLElement>('[data-game-account]');
  if (accountButton) {
    // Swapping to a main or an alt, from the photo bar or the menu, asks first when there
    // are changes not saved.
    const chosen = Number(accountButton.dataset.gameAccount);
    setAccountMenu(false);
    if (chosen === openGameAccountId() && openListed === null && view.openPage === 'player') return true;
    leaveParts(PLAYER_PARTS, () => {
      closePlayerParts();
      openListed = null;
      setActiveAccount(chosen);
      draw();
    });
    return true;
  }
  const farmButton = target.closest<HTMLElement>('[data-listed-account]');
  if (farmButton) {
    // A farm opens on its own, as the game shows it; the photo bar leads back.
    const chosen = Number(farmButton.dataset.listedAccount);
    leaveParts(PLAYER_PARTS, () => {
      closePlayerParts();
      openListed = chosen;
      draw();
    });
    return true;
  }
  const editAccountsButton = target.closest<HTMLElement>('[data-edit-accounts]');
  if (editAccountsButton) {
    // Opens on the profile, on the account the player is on, with the photo row in place.
    setAccountMenu(false);
    leaveParts(PLAYER_PARTS, () => {
      closePlayerParts();
      openListed = null;
      pickedCharacter = null;
      removingCharacter = null;
      playerEditing.add('kinds');
      view.openPage = 'player';
      view.openSubPage = '';
      startAtTop.wholePage = true;
      draw();
    });
    return true;
  }
  const foldButton = target.closest<HTMLElement>('[data-profile-fold]');
  if (foldButton) {
    if (window.innerWidth < 1000) {
      const part = foldButton.dataset.profileFold ?? '';
      if (closedProfileParts.has(part)) closedProfileParts.delete(part); else closedProfileParts.add(part);
      draw();
    }
    return true;
  }
  if (target.closest('[data-arena-team]')) {
    // Closed at first on a phone; on a computer the Arena team is always open.
    if (window.innerWidth < 1000) { arenaOpen = !(arenaOpen ?? true); draw(); }
    return true;
  }
  const stagesButton = target.closest<HTMLElement>('[data-labyrinth-stages]');
  if (stagesButton) {
    labyrinthOpen = !(labyrinthOpen ?? window.innerWidth >= 1000);
    draw();
    return true;
  }
  const characterPick = target.closest<HTMLElement>('[data-pick-character]');
  if (characterPick) {
    pickedCharacter = characterPick.dataset.pickCharacter ?? null;
    draw();
    return true;
  }
  const removeAnswer = target.closest<HTMLElement>('[data-remove-answer]');
  if (removeAnswer) {
    // Tapping beside the question is the same as Cancel.
    if (removeAnswer.dataset.removeAnswer === 'cancel' && target.closest('.leave-prompt-box') && !target.closest('button')) return true;
    if (removeAnswer.dataset.removeAnswer === 'remove' && removingCharacter) void removeCharacter(removingCharacter);
    else { removingCharacter = null; draw(); }
    return true;
  }
  const accountKindPick = target.closest<HTMLButtonElement>('[data-account-kind]');
  if (accountKindPick && !accountKindPick.disabled) {
    const [id, kind] = (accountKindPick.dataset.accountKind as string).split('|');
    // Remove asks first, in a pop-up (owner, 25 Nov).
    if (kind === 'remove') {
      removingCharacter = id;
      draw();
      return true;
    }
    const pickedRow = allMyAccounts().find(row => String(row.id) === id);
    if ((kind === 'alt' || kind === 'main') && pickedRow && tooSmallForAlt(powerOfAccount(pickedRow))) {
      showPlayerNote('kinds', kind === 'main' ? MAIN_TOO_SMALL : ALT_TOO_SMALL);
      return true;
    }
    // Always one main: a new main makes the old one an alt (a farm under 500M).
    if (kind === 'main') {
      for (const row of allMyAccounts()) {
        const column = 'kind:' + String(row.id);
        if (String(row.id) !== id && draftValue(column, 'kinds') === 'main') kindsDraft[column] = tooSmallForAlt(powerOfAccount(row)) ? 'farm' : 'alt';
      }
    }
    kindsDraft['kind:' + id] = kind;
    draw();
    return true;
  }
  const addButton = target.closest<HTMLElement>('[data-add-account]');
  if (addButton) {
    setAccountMenu(false);
    leaveParts(PLAYER_PARTS, () => {
      closePlayerParts();
      openListed = 'new';
      // "Add farm" on an SvS's preparation: the kind is already picked.
      if (addButton.dataset.addAccount) listedDraft.kind = addButton.dataset.addAccount;
      playerEditing.add('listed');
      view.openPage = 'player';
      view.openSubPage = '';
      startAtTop.wholePage = true;
      draw();
      document.querySelector<HTMLInputElement>('#player-in_game_id')?.focus();
    });
    return true;
  }
  const kindPick = target.closest<HTMLButtonElement>('[data-kind-pick]');
  if (kindPick && !kindPick.disabled) {
    if ((kindPick.dataset.kindPick === 'alt' || kindPick.dataset.kindPick === 'main') && lookUp.kind === 'found' && tooSmallForAlt(lookUp.game.power)) {
      showPlayerNote('in_game_id', kindPick.dataset.kindPick === 'main' ? MAIN_TOO_SMALL : ALT_TOO_SMALL);
      return true;
    }
    listedDraft.kind = kindPick.dataset.kindPick;
    draw();
    return true;
  }
  const cancelButton = target.closest<HTMLElement>('[data-cancel-part]');
  if (cancelButton) {
    // Cancel drops the part's changes and closes it, without asking: that is what it is for.
    const part = cancelButton.dataset.cancelPart as string;
    dropDraft(part);
    playerEditing.delete(part);
    if (part === 'listed') { openListed = null; lookUp = { kind: 'none' }; }
    draw();
    return true;
  }
  if (personFormClick(target)) return true;
  const editButton = target.closest<HTMLElement>('[data-player-edit]');
  if (editButton) {
    const part = editButton.dataset.playerEdit as string;
    if (!playerEditing.has(part)) {
      playerEditing.add(part);
      // A first time zone comes from the device, ready to save (her decision: filled from the device).
      if (part === 'person' && !savedValue('time_zone')) playerDraft.time_zone = deviceZone();
      draw();
      return true;
    }
    leaveParts([part], () => { playerEditing.delete(part); draw(); });
    return true;
  }
  const troopSelect = target.closest<HTMLElement>('[data-troop-select]');
  if (troopSelect) {
    // Which Exalted troop the level line under the pictures sets.
    pickedTroop = troopSelect.dataset.troopSelect as TroopKind;
    draw();
    return true;
  }
  const troopPick = target.closest<HTMLElement>('[data-troop-pick]');
  if (troopPick) {
    // The skill level of an Exalted troop: Lvl. 0 to 3 (not set is not a level).
    const [kind, , value] = (troopPick.dataset.troopPick as string).split('|');
    playerDraft[kind + '_skill_level'] = Number(value);
    draw();
    return true;
  }
  const settleButton = target.closest<HTMLElement>('[data-settle-move]');
  if (settleButton) {
    // Confirm: the account's alliance becomes the one the game shows now, and so does "my
    // alliance" when it is the account the player is on. Dismiss: it stays for 3 days.
    const [choice, id] = (settleButton.dataset.settleMove as string).split('|') as ['confirm' | 'dismiss', string];
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-settle-move]'));
    for (const button of buttons) button.disabled = true;
    void settleAllianceMove(id, choice).then(async () => {
      await rereadGameData([id]);
      const active = myAccountRow();
      const allianceId = active && String(active.in_game_id ?? '') === id ? allianceIdOfAccount(active) : null;
      if (allianceId) view.myAllianceId = allianceId;
      draw();
    }).catch(problem => {
      for (const button of buttons) button.disabled = false;
      showPlayerNote('move', problem instanceof Error ? problem.message : String(problem));
    });
    return true;
  }
  const refreshButton = target.closest<HTMLElement>('[data-game-refresh]');
  if (refreshButton) {
    // Asks the database for a fresh read; the job that reads the game runs every minute
    // and asks again while the game is still being read, so the page looks again every
    // minute until the fresh copy is in.
    const id = refreshButton.dataset.gameRefresh as string;
    refreshButton.setAttribute('disabled', '');
    void askGameRefresh(id).then(() => {
      const game = gameReads.get(id);
      if (game) gameReads.set(id, { ...game, asked: true });
      draw();
      refreshWatches.delete(id);
      watchRefresh(id);
    }).catch(() => { refreshButton.removeAttribute('disabled'); });
    return true;
  }
  return false;
}

function playerInput(event: Event): HTMLInputElement | null {
  const input = event.target as HTMLElement | null;
  return input instanceof HTMLInputElement && input.dataset.playerField ? input : null;
}

// While typing, only what the field can hold gets in, and the change is kept until the
// player saves. A whole in-game id is looked up in the game at once.
function filterPlayerTyping(event: Event): void {
  const input = playerInput(event);
  if (!input) return;
  const field = input.dataset.playerField as string;
  const kept = field === 'in_game_id' ? filterId(input.value) : filterFoundryPower(input.value);
  // Foundry power is written with its thousands marked while it is typed, as it is shown.
  const shown = field === 'foundry_power' ? foundryText(kept) : kept;
  if (shown !== input.value) input.value = shown;
  const part = field === 'foundry_power' ? 'foundry' : 'listed';
  draftFor(part)[field] = field === 'foundry_power' ? (kept === '' ? null : Number(kept)) : kept;
  showPlayerNote(field, '');
  if (field === 'in_game_id') lookUpTypedId(kept);
  refreshSaveButton(part);
}

// What a typed id is in the game. Looked up once typing pauses with at least 8 digits
// (an 8-digit start can be part of a longer id); an id already among the person's
// accounts is not looked up. The game's answer is the check: no player, no Save.
let lookUpFor = '';
let lookUpTimer = 0;
function lookUpTypedId(id: string): void {
  window.clearTimeout(lookUpTimer);
  if (idProblem(id) !== '') {
    if (lookUp.kind !== 'none') { lookUp = { kind: 'none' }; lookUpFor = ''; draw(); }
    return;
  }
  if (id === lookUpFor) return;
  // The answer shown was for another id: it goes at once, so Save never pairs the new id
  // with the old answer.
  if (lookUp.kind !== 'none') { lookUp = { kind: 'none' }; lookUpFor = ''; draw(); }
  lookUpTimer = window.setTimeout(() => lookUpNow(id), 600);
}

function lookUpNow(id: string): void {
  if (id === lookUpFor) return;
  lookUpFor = id;
  if (allMyAccounts().some(one => String(one.in_game_id) === id)) { lookUp = { kind: 'taken' }; draw(); return; }
  lookUp = { kind: 'looking' };
  draw();
  void lookUpGameAccount(id).then(answer => {
    if (lookUpFor !== id) return;
    lookUp = answer ? {
      kind: 'found', game: { ...emptyGameRead(), name: answer.name, avatar: answer.avatar, power: answer.power ?? null, furnace: answer.furnace ?? null,
        state: answer.state, allianceTag: answer.alliance, asked: true }
    } : { kind: 'missing' };
    draw();
  }).catch(() => { if (lookUpFor === id) { lookUp = { kind: 'missing' }; draw(); } });
}

function leavePlayerFieldOnEnter(event: KeyboardEvent): void {
  if (event.key === 'Enter' && playerInput(event)) (event.target as HTMLInputElement).blur();
}

// The second tap on Remove or Unlink on a working page.
async function removeFromWorkingPage(edit: string): Promise<void> {
  const parts = edit.split('|');
  view.editing = null;
  if (parts[0] === 'remove') {
    await deleteRow(parts[1], 'id', Number(parts[2])).catch(() => undefined);
    await rereadTables(parts[1]);
  } else if (parts[0] === 'unlink') {
    await saveRow('alliances', { id: parts[1], main_alliance_id: null }).catch(() => undefined);
    alliances = await loadAlliances().catch(() => alliances);
    rememberAlliances(alliances);
  }
  draw();
}

// A fort's alliance or who its reward counts for, picked in place on the Phase or
// Season tab. Saved at once, keeping whatever else the fort already has (its battle
// time, the buffs kept for leads). Picking no alliance takes the fort off the plan.
// The choice is "holder|<alliance id or empty>" or "credit|<'', 'shared' or an id>".
function saveFortChoice(placeText: string, choice: string): void {
  if (!person) return;
  // The Phase page always writes the season itself, never a draft left open on Season.
  if (!isOnFortressPhase() && fortDraftTakes(placeText, choice)) return;
  const [season, phase, fort] = placeText.split('|');
  const [field, value] = choice.split('|');
  const place = { season: Number(season), phase: Number(phase), fort };
  const held = fortAssignments.find(one => one.season === place.season && one.phase === place.phase && one.fort === fort);
  if (isOnFortressPhase()) fortPhaseEdit.remember(placeText, held);
  const battleAt = fortBattleAt(held);
  const userId = person.userId;
  // Giving a reward to the one it already goes to gives it back to the holder.
  const creditedTo = field === 'credit' && held?.creditedTo === value ? '' : value;
  const save = field === 'credit'
    // Only a held fort has a reward to count for anyone.
    ? (held ? saveFortAssignment(place, { allianceId: held.allianceId, creditedTo, battleAt }, userId) : Promise.resolve())
    : value
      // A new holder starts counting for its own default; the same holder keeps who it counts for (her, 17 Dec 00:09).
      ? saveFortAssignment(place, { allianceId: value, creditedTo: held && held.allianceId === value ? held.creditedTo : '', battleAt }, userId)
      : held ? deleteRow('fort_assignments', 'id', held.id) : Promise.resolve();
  const saved = save.then(async () => {
    fortAssignments = await loadFortAssignments().catch(() => fortAssignments);
    fortSaveProblem = '';
    draw();
  }).catch(problem => {
    fortSaveProblem = problem instanceof Error ? problem.message : String(problem);
    draw();
  });
  fortSaving = Promise.all([fortSaving, saved]).then(() => undefined);
}

// The result saved for an event's date, of an alliance and a legion where it has them.
function savedResultOf(eventTypeId: string, date: string, allianceId: string | null, legion: string | null): Record<string, unknown> | undefined {
  return (tableRows.get('results') ?? []).find(one => one.event_type_id === eventTypeId && one.event_date === date &&
    (one.alliance_id ?? null) === allianceId && (one.legion ?? null) === legion);
}

// The tag typed under Add alliance: the alliance is added when no one has it, approved, and holds the fort (her, 26 Dec). Capitals
// count: TOP and top are two alliances.
let addingFortAlliance = false;
async function giveFortToNewAlliance(placeText: string, tag: string): Promise<void> {
  if (addingFortAlliance || !tag) return;
  addingFortAlliance = true;
  try {
    const id = alliances.find(one => one.tag === tag)?.id
      ?? await addAllianceByTag(tag, Math.max(0, ...alliances.map(one => one.sortOrder)) + 1, person?.userId, alliances.map(one => one.id));
    alliances = await loadAlliances().catch(() => alliances);
    rememberAlliances(alliances);
    view.fortressOpenPlace = '';
    view.fortAddingAlliance = false;
    saveFortChoice(placeText, 'holder|' + id);
  } catch (problem) {
    fortSaveProblem = 'Could not add ' + tag + ': ' + (problem instanceof Error ? problem.message : String(problem));
    draw();
  } finally { addingFortAlliance = false; }
}

// What a working page's form saves, and the tables to read again after it.
async function saveWorkingForm(
  formName: string, key: string, text: (name: string) => string, values: FormData, userId: string
): Promise<string[]> {
  const now = new Date().toISOString();
  const orNull = (name: string) => text(name) || null;
  const hour = (name: string) => {
    if (!text(name)) return null;
    const number = Number(text(name));
    if (!Number.isInteger(number) || number < 0 || number > 23) throw new Error(`"${text(name)}" is not an hour from 0 to 23.`);
    return number;
  };
  const decimal = (name: string) => {
    if (!text(name)) return null;
    const number = Number(text(name).replace(/[, ]/g, ''));
    if (Number.isNaN(number)) throw new Error(`"${text(name)}" is not a number.`);
    return number;
  };
  const run = currentEventRun();
  const runColumns = run ? { event_type_id: run.eventTypeId, event_date: textFromDay(run.startDay) } : null;

  // Answers are kept per game account: each one ticked in "Save for which accounts?", or
  // the main when there are no alts. The answer saved is that account's own, new or not.
  const savedFor = String(values.get('save_for') ?? '');
  const active = person ? (savedFor ? myGameAccounts().find(one => String(one.id) === savedFor)
    : myGameAccounts().find(one => one.kind === 'main')) ?? null : null;
  if (formName === 'availability') {
    if (!runColumns) throw new Error('No event is coming up.');
    if (!active) throw new Error('Fill in your details on your page first.');
    key = String((tableRows.get('availability') ?? []).find(one => one.event_type_id === runColumns.event_type_id &&
      one.event_date === runColumns.event_date && one.game_account_id === active.id)?.id ?? '');
    const from = hour('from_hour_utc');
    const to = hour('to_hour_utc');
    const isUnavailable = values.get('is_unavailable') === 'on';
    if (!isUnavailable && (from === null || to === null)) throw new Error('Fill in the hours you can play, or tick that you cannot play.');
    const saved = await saveRow('availability', {
      id: key || undefined, ...runColumns, account_id: userId, game_account_id: active.id,
      alliance_id: allianceIdOfAccount(active) ?? view.myAllianceId, playing_for_alliance_id: orNull('playing_for_alliance_id'),
      is_unavailable: isUnavailable,
      has_monthly_card: values.get('has_monthly_card') === 'on',
      updated_at: now
    }, key ? '' : 'event_type_id,event_date,game_account_id');
    await deleteRow('availability_times', 'availability_id', saved.id);
    if (!isUnavailable && from !== null && to !== null) {
      await saveRow('availability_times', { availability_id: saved.id, from_hour_utc: from, to_hour_utc: to });
    }
    return ['availability', 'availability_times'];
  }
  if (formName === 'roster') {
    if (!runColumns) throw new Error('No event is coming up.');
    await saveRow('rosters', { ...runColumns, alliance_id: text('allianceId') || text('alliance_id'), status: 'in_progress', updated_by: userId, updated_at: now });
    return ['rosters'];
  }
  if (formName === 'roster-member') {
    await saveRow('roster_members', {
      roster_id: Number(key), in_game_name: text('in_game_name'), in_game_id: text('in_game_id'),
      member_role: text('member_role') || 'joiner', note: orNull('note')
    });
    return ['roster_members'];
  }
  if (formName === 'plan') {
    if (!runColumns && !key) throw new Error('No event is coming up.');
    await saveRow('plans', {
      id: key || undefined, ...(key ? {} : runColumns), title: text('title'), status: text('status') || 'draft',
      content: text('content'), updated_by: userId, updated_at: now
    });
    return ['plans'];
  }
  if (formName === 'result') {
    const [eventTypeId, date, keyAllianceId, existingId] = key.split('|');
    const allianceId = keyAllianceId || orNull('alliance_id');
    const legion = orNull('detail_legion');
    // A Championship round left as it was (no opponent typed, no lane tapped) is not
    // a result yet: it is left out rather than kept as a 0:3 loss.
    if (eventTypeId === 'alliance-championship') {
      for (let round = 1; round <= 5; round++) {
        const suffix = round === 1 ? '' : '_' + round;
        if (!text('opponent_state' + suffix) && !text('opponent_alliance' + suffix) && text(`detail_round${round}_lanes`) === 'ttt') {
          for (const part of ['lanes', 'ours', 'theirs']) values.delete(`detail_round${round}_${part}`);
        }
      }
    }
    // A member's results go to the alliance's R4s as a ticket, saved once one approves them
    // (Roxanne, 27 Nov).
    if (allianceId && SUBMITTED_EVENTS.includes(eventTypeId) && !leadsAlliance(person, allianceId)) {
      await saveRow('result_submissions', {
        event_type_id: eventTypeId, event_date: date, alliance_id: allianceId, fields: fieldsOfForm(values),
        submitted_by: userId, submitted_at: now, status: 'open'
      });
      return ['result_submissions'];
    }
    // An R4 approving a member's submission: the results are saved as approved, with the
    // member credited for them.
    const submissionId = text('submission_id');
    const submission = submissionId
      ? (tableRows.get('result_submissions') ?? []).find(one => String(one.id) === submissionId) : undefined;
    // Everyone who put results in is credited, each once (Roxanne, 27 Nov): the member
    // whose submission is approved, or the R4 saving them.
    if (ALLIANCE_RESULT_EVENTS.includes(eventTypeId)) {
      const before = String((tableRows.get('result_details') ?? [])
        .find(one => String(one.result_id) === existingId && one.detail_key === 'submitted_by')?.detail_value ?? '');
      const contributors = before.split(',').filter(Boolean);
      const contributor = submission ? String(submission.submitted_by) : userId;
      if (!contributors.includes(contributor)) contributors.push(contributor);
      values.set('detail_submitted_by', contributors.join(','));
    }
    const whole = (name: string) => {
      if (!text(name)) return null;
      const number = Number(text(name));
      if (!Number.isInteger(number)) throw new Error(`"${text(name)}" is not a whole number.`);
      return number;
    };
    // Winter Siege's "no opponent" is kept with the result's details; a win or loss is
    // its outcome too.
    const outcome = orNull('outcome') ?? (['win', 'loss'].includes(text('detail_outcome')) ? text('detail_outcome') : null);
    const before = (tableRows.get('results') ?? []).find(one => String(one.id) === existingId);
    // A Championship's ranking is sorted by points and flags as it is saved, and our place
    // in it is the run's rank.
    const ranking = eventTypeId === 'alliance-championship' ? rankingFromForm(values) : null;
    if (ranking) {
      values.set('detail_ranking', JSON.stringify(ranking.rows));
      values.set('rank', ranking.rank === null ? '' : String(ranking.rank));
    }
    const rank = whole('rank');
    // An SvS or Sunfire Castle edited in place: its points, Occupation Ranking and
    // president are turned into the details and columns it is kept as, and the SvS's State
    // of Power result follows from its two parts.
    const president = eventTypeId === 'svs' || eventTypeId === 'sunfire' ? svsDetailsFromEdit(values, eventTypeId === 'svs') : null;
    // One result per event, date and alliance, and per legion where it has them (her, 26 Dec): the database refuses a
    // second one too (supabase/one-result-per-event.sql).
    if (!existingId) {
      await rereadTables('results');
      if (savedResultOf(eventTypeId, date, allianceId, legion)) throw new Error(RESULT_ALREADY_SAVED);
    }
    const saved = await saveRow('results', {
      id: existingId ? Number(existingId) : undefined, event_type_id: eventTypeId, event_date: date,
      alliance_id: allianceId, ...(legion ? { legion } : {}), state_alliance_id: orNull('state_alliance_id'),
      outcome, rank, note: orNull('note'),
      ...(president ? { president_alliance_id: president.allianceId, president_name: president.name } : {}),
      updated_by: userId, updated_at: now
    });
    // A Championship group rank adds the alliance's Stars for its tier; changing a rank
    // already recorded takes back what the old rank gave.
    if (eventTypeId === 'alliance-championship' && allianceId && rank !== (before?.rank ?? null)) {
      await rereadTables('alliance_records');
      const record = (tableRows.get('alliance_records') ?? []).find(one => one.alliance_id === allianceId);
      const tier = String(record?.championship_tier ?? 'Iron');
      const change = championshipStars(tier, rank) - championshipStars(tier, (before?.rank as number | null) ?? null);
      if (change) {
        await saveRow('alliance_records', {
          alliance_id: allianceId, championship_tier: tier,
          championship_stars: (Number(record?.championship_stars) || 0) + change, updated_by: userId, updated_at: now
        }, 'alliance_id');
      }
    }
    // The transfer after this battle gets its transfer manager (Roxanne, 26 Nov): the new
    // president ("setting the president also sets the transfer manager"), or, when we won
    // Preparation and lost the Battle, the former president ("the former president is the
    // transfer manager unless we edit it"). Only when the president or the two results
    // changed, so a manager changed on the card stays.
    if (president && eventTypeId === transferFollows) {
      const oldDetail = (key: string) => String((tableRows.get('result_details') ?? [])
        .find(one => String(one.result_id) === existingId && one.detail_key === key)?.detail_value ?? '');
      const preparation = String(values.get('detail_preparation') ?? '');
      const battle = String(values.get('detail_castle_battle') ?? '');
      const presidentId = text('detail_president_id');
      const changed = presidentId !== oldDetail('president_id') || president.name !== String(before?.president_name ?? '') ||
        preparation !== oldDetail('preparation') || battle !== oldDetail('castle_battle');
      const transferDate = allTransferDates().find(one => one > date);
      if (changed && transferDate && battleDayBefore(transferDate) === date) {
        const manager = preparation === 'win' && battle === 'loss' ? formerPresident(date)
          : president.name ? { id: presidentId, name: president.name, avatar: text('detail_president_avatar'),
              alliance: String(values.get('president') ?? '').match(/^\[([^\]]+)\]/)?.[1] ?? '' } : null;
        if (manager) {
          await changeTransfer(transferDate, { manager_id: manager.id ? Number(manager.id) : null, manager_name: manager.name,
            manager_avatar: manager.avatar || null, manager_alliance: manager.alliance || null });
          await reloadTransfers();
        }
      }
    }
    await deleteRow('result_details', 'result_id', saved.id);
    // The site's build knows FormData's forEach, not its entries.
    const details: [string, string][] = [];
    values.forEach((value, name) => {
      if (name.startsWith('detail_') && String(value).trim()) details.push([name.slice(7), String(value).trim()]);
    });
    for (const [detailKey, detailValue] of details) {
      await saveRow('result_details', { result_id: saved.id, detail_key: detailKey, detail_value: detailValue });
    }
    await deleteRow('result_opponents', 'result_id', saved.id);
    for (const [slot, suffix] of [[1, ''], [2, '_2'], [3, '_3'], [4, '_4'], [5, '_5']] as [number, string][]) {
      if (text('opponent_state' + suffix) || text('opponent_alliance' + suffix)) {
        await saveRow('result_opponents', { result_id: saved.id, slot,
          opponent_state: whole('opponent_state' + suffix), opponent_alliance: orNull('opponent_alliance' + suffix) }, 'result_id,slot');
      }
    }
    if (submission) {
      await saveRow('result_submissions', { id: submission.id, status: 'approved', resolved_by: userId, resolved_at: now });
    }
    return ['results', 'result_details', 'result_opponents', 'alliance_records', 'result_submissions'];
  }
  if (formName === 'personal') {
    const [scheduleId, originalDate, existingId] = key.split('|');
    const rank = text('rank') ? Number(text('rank')) : null;
    if (rank !== null && !Number.isInteger(rank)) throw new Error(`"${text('rank')}" is not a rank.`);
    await saveRow('personal_entries', {
      id: existingId ? Number(existingId) : undefined, account_id: userId, schedule_id: scheduleId, original_date: originalDate,
      my_time: cleanTime(text('my_time')), rank, note: orNull('note'), updated_at: now
    });
    return ['personal_entries'];
  }
  // The SvS opponent set on the Matchmaking line: its results row is made when it has none yet, and the opponent kept
  // as in its Results (slot 1).
  if (formName === 'svs-opponent') {
    const [runDate, resultId] = key.split('|');
    const state = text('opponent_state').replace(/^#/, '');
    if (state && !/^\d+$/.test(state)) throw new Error(`"${state}" is not a state number.`);
    // One result per SvS: one made since the page was drawn is used, not doubled.
    if (!resultId) await rereadTables('results');
    const madeId = resultId || savedResultOf('svs', runDate, null, null)?.id;
    const saved = await saveRow('results', {
      ...(madeId ? { id: Number(madeId) } : { event_type_id: 'svs', event_date: runDate }), updated_by: userId, updated_at: now
    });
    await deleteRow('result_opponents', 'result_id', saved.id);
    if (state) await saveRow('result_opponents', { result_id: saved.id, slot: 1, opponent_state: Number(state), opponent_alliance: null }, 'result_id,slot');
    return ['results', 'result_opponents'];
  }
  // An alliance's plan for an event, kept for every run of it after (Roxanne, 27 Nov).
  if (formName === 'plan-note') {
    const [eventTypeId, allianceId] = key.split('|');
    await rereadTables('alliance_records');
    const record = (tableRows.get('alliance_records') ?? []).find(one => one.alliance_id === allianceId);
    const notes = { ...((record?.event_notes as Record<string, string> | null | undefined) ?? {}) };
    const note = String(values.get('note') ?? '').trim();
    if (note) notes[eventTypeId] = note;
    else delete notes[eventTypeId];
    await saveRow('alliance_records', { alliance_id: allianceId, event_notes: notes, updated_by: userId, updated_at: now }, 'alliance_id');
    return ['alliance_records'];
  }
  if (formName === 'alliance-records') {
    const stars = text('championship_stars') ? Number(text('championship_stars')) : null;
    if (stars !== null && !Number.isInteger(stars)) throw new Error(`"${text('championship_stars')}" is not a number of stars.`);
    await saveRow('alliance_records', {
      alliance_id: key,
      results_off: ALLIANCE_RESULT_EVENTS.filter(eventTypeId => values.get('keep_' + eventTypeId) !== 'on'),
      showdown_star_rating: decimal('showdown_star_rating'),
      winter_siege_tier: orNull('winter_siege_tier'), championship_tier: orNull('championship_tier'),
      championship_stars: stars, updated_by: userId, updated_at: now
    }, 'alliance_id');
    return ['alliance_records'];
  }
  if (formName === 'opponent-note') {
    const state = Number(text('opponent_state'));
    if (!Number.isInteger(state)) throw new Error(`"${text('opponent_state')}" is not a state number.`);
    await saveRow('opponent_notes', {
      opponent_state: state, opponent_tag: text('opponent_tag'), alliance_id: key, note: text('note'), written_by: userId
    });
    return ['opponent_notes'];
  }
  if (formName === 'blacklist') {
    await saveRow('blacklist', { in_game_id: text('in_game_id'), in_game_name: orNull('in_game_name'),
      reason: text('reason'), added_by: userId, added_at: now }, 'in_game_id');
    return ['blacklist'];
  }
  if (formName === 'academy') {
    await saveRow('alliances', { id: text('alliance_id'), main_alliance_id: key, updated_by: userId, updated_at: now });
    alliances = await loadAlliances().catch(() => alliances);
    rememberAlliances(alliances);
    return ['alliances'];
  }
  if (formName === 'rally-lead') {
    await saveRow('rally_leads', {
      alliance_id: text('alliance_id'), in_game_name: text('in_game_name'), in_game_id: orNull('in_game_id'),
      tier: text('tier') === 'castle' ? 'castle' : 'turret', sort_order: rallyLeads.length,
      updated_by: userId, updated_at: now
    });
    return ['rally_leads'];
  }
  if (formName === 'fort-reserve') {
    const count = decimal('reserved_for_leads') ?? 0;
    if (!Number.isInteger(count) || count < 0) throw new Error('Write how many as a whole number, 0 or more.');
    await saveRow('fort_assignments', { id: Number(key), reserved_for_leads: count, updated_by: userId, updated_at: now });
    return ['fort_assignments'];
  }
  if (formName === 'buff-share') {
    const count = decimal('quantity') ?? 0;
    if (!Number.isInteger(count) || count < 0) throw new Error('Write how many as a whole number, 0 or more.');
    const leadId = Number(text('rally_lead_id'));
    const existing = buffAllocations.find(one => one.fortAssignmentId === Number(key) && one.rallyLeadId === leadId);
    // Giving a lead 0 takes their share of this fort away.
    if (count === 0) {
      if (existing) await deleteRow('buff_allocations', 'id', existing.id);
    } else {
      await saveRow('buff_allocations', {
        fort_assignment_id: Number(key), rally_lead_id: leadId, quantity: count, updated_by: userId, updated_at: now
      }, 'fort_assignment_id,rally_lead_id');
    }
    return ['buff_allocations'];
  }
  if (formName === 'facility') {
    await saveRow('facilities', { id: Number(key), alliance_id: orNull('alliance_id'), updated_by: userId, updated_at: now });
    return ['facilities'];
  }
  if (formName === 'setting') {
    await saveRow('settings', { id: Number(key), setting_value: text('setting_value'), updated_by: userId, updated_at: now });
    return ['settings'];
  }
  if (formName === 'role') {
    const role = text('role');
    // The person picked in the player search: the role goes to the owner of that account.
    const inGameId = text('account_id');
    if (!inGameId) throw new Error('Pick the person from the players found.');
    const owner = (tableRows.get('game_accounts') ?? []).find(one => String(one.in_game_id) === inGameId)?.owner_id;
    if (!owner) throw new Error('This player has not signed in on the site yet.');
    if (role === 'alliance_manager' && !text('alliance_id')) throw new Error('Pick the alliance this person manages.');
    await saveRow('account_roles', {
      account_id: String(owner), role, alliance_id: role === 'alliance_manager' ? text('alliance_id') : null,
      granted_by: userId, granted_at: now
    });
    forgetPlayerSearch('form-account_id');
    return ['account_roles'];
  }
  return [];
}

// What a pencil's form saves. A typed time that is not a time of day stops it here.
function saveEdit(
  formName: string, key: string, text: (name: string) => string, values: FormData, userId: string
): Promise<void> {
  const wholeNumber = (name: string) => {
    if (!text(name)) return null;
    const number = Number(text(name));
    if (!Number.isInteger(number) || number < 1) throw new Error(`"${text(name)}" is not a number of days.`);
    return number;
  };
  if (formName === 'edit-schedule') {
    return saveScheduleRepeat(key, {
      firstDate: text('firstDate'),
      repeatEveryDays: wholeNumber('repeatEveryDays'),
      lengthDays: wholeNumber('lengthDays'),
      startTimeUtc: cleanTime(text('startTimeUtc')),
      endTimeUtc: cleanTime(text('endTimeUtc')),
      datesAreEstimated: values.get('datesAreEstimated') === 'on',
      yearlyRule: text('yearlyRule') || null
    }, userId);
  }
  if (formName === 'edit-alliance-time') {
    return saveAllianceTime(key, {
      startTimeUtc: cleanTime(text('startTimeUtc')), endTimeUtc: cleanTime(text('endTimeUtc'))
    }, userId);
  }
  if (formName === 'edit-date') {
    const [scheduleId, originalDate] = key.split('|');
    return saveDateChange(scheduleId, originalDate, {
      movedToDate: text('movedToDate') || null,
      startTimeUtc: cleanTime(text('startTimeUtc')),
      endTimeUtc: cleanTime(text('endTimeUtc')),
      isConfirmed: values.get('isConfirmed') === 'on',
      note: text('note') || null
    }, userId);
  }
  if (formName === 'edit-fort') {
    const [, season, phase, fort] = key.split('|');
    const battleTime = cleanTime(text('battleTime'));
    const battleDay = fortBattleDayOf(Number(season), Number(phase));
    return saveFortAssignment({ season: Number(season), phase: Number(phase), fort }, {
      allianceId: text('allianceId'),
      creditedTo: text('creditedTo'),
      // The database keeps the battle's full date and time in UTC.
      battleAt: battleTime && battleDay !== null ? textFromDay(battleDay) + 'T' + battleTime + ':00Z' : null
    }, userId);
  }
  return Promise.resolve();
}

// The battle day of a season's phase, counted from the first battle day written down.
function fortBattleDayOf(season: number, phase: number): number | null {
  if (Number.isNaN(firstFortBattleDay)) return null;
  const count = { firstBattleDay: firstFortBattleDay, firstSeason: FIRST_FORT_SEASON };
  // Seasons run back to back; search the days around the first battle day for this one.
  for (let day = firstFortBattleDay - 400; day <= firstFortBattleDay + 4000; day++) {
    const fortDay = fortPhaseOfDay(day, count);
    if (fortDay && fortDay.season === season && fortDay.phase === phase) return day;
  }
  return null;
}

// After a save: read again what it changed, then redraw.
async function reloadAfterEdit(formName: string): Promise<void> {
  if (formName === 'edit-fort') {
    fortAssignments = await loadFortAssignments().catch(() => fortAssignments);
  } else {
    const [loadedSchedules, changes] = await Promise.all([loadSchedules(), loadDateChanges()]);
    schedules = loadedSchedules;
    expandOptions = calendarOptions(loadedSchedules, changes);
    // A moved SvS or Sunfire changes which battle a transfer follows.
    rememberBattleDays();
  }
  draw();
}

// Opening an event: from a bar (or anything on it), from the day's timeline, or from
// another event's page. Tapping a bar never picks a day; the whole event is lit
// instead, and its timeline marks the row on now, or the row of what was tapped.
function openEventFrom(button: HTMLElement, target: HTMLElement): void {
  const bar = button.closest<HTMLElement>('.bar');
  const isFromDay = Boolean(button.closest('.day-panel')) && !button.closest('.event-page') &&
    !button.closest('.panel-backs');

  view.openEventKey = button.dataset.openEvent as string;
  view.pickedRowKey = null;
  view.tappedKey = view.openEventKey;
  view.tappedMinute = NaN;

  if (bar) {
    const dayAttribute = bar.dataset.day;
    if (dayAttribute) view.openEventDay = dayFromText(dayAttribute);
    // The day, phase or part under the finger gives the minute; a ticket or a line
    // under the bar counts as the bar itself.
    const inner = target.closest<HTMLElement>('[data-start-minute]');
    const isTicket = Boolean(target.closest('.bar-stripe, .bar-stripe-end, .opening-mark'));
    view.tappedMinute = inner && bar.contains(inner) && !isTicket
      ? Number(inner.dataset.startMinute) : Number(bar.dataset.tapMinute);
    view.openedFromDay = null;
  } else if (isFromDay) {
    view.openEventDay = view.chosenDay;
    view.openedFromDay = view.chosenDay;
    view.tappedMinute = button.dataset.tapMinute
      ? Number(button.dataset.tapMinute) : view.chosenDay * MINUTES_PER_DAY;
  }

  view.isPanelOpen = true;
  startAtTop.panel = true;
  view.scrollsToMarkedRow = true;
}

// ---------- Swiping the calendar on a phone ----------
// A phone has no arrows: a sideways swipe over the calendar moves a month, a week or a
// year, the same as the arrows on a computer. A swipe that is mostly up or down is
// scrolling and is left alone.
const PHONE_WIDTH = 1000;
const SWIPE_DISTANCE = 60;
let swipeStart: { x: number; y: number; onFortressPhase: boolean; phases?: number } | null = null;

// The Phase page of the fortress is open.
function isOnFortressPhase(): boolean {
  return view.openPage === 'fortress' && (view.openSubPage || 'phase') === 'phase';
}

// Moves the fortress pages by a number of phases; back on the phase being played,
// they follow it again as the weeks go by.
function stepFortressPhases(phases: number): void {
  const next = (view.fortressBattleDay ?? playedFortBattleDay()) + 7 * phases;
  view.fortressBattleDay = next === playedFortBattleDay() ? null : next;
}

function isOnInvitesOrRecords(): boolean {
  return view.openPage === 'transfers' && (view.openSubPage === 'invites' || view.openSubPage === 'records');
}

function startSwipe(event: TouchEvent): void {
  const target = event.target as HTMLElement | null;
  swipeStart = null;
  if (event.touches.length !== 1) return;
  const touch = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  // The fortress phase moves on any screen a finger can swipe.
  if (isOnFortressPhase() && target?.closest('.fort-board')) {
    swipeStart = { ...touch, onFortressPhase: true };
    return;
  }
  // Fortress Season on a phone moves a season at a time, as Phase moves a phase (Roxanne, 10 Dec).
  if (view.openPage === 'fortress' && view.openSubPage === 'season' && window.innerWidth < PHONE_WIDTH
    && !view.fortressEditing && target?.closest('.fort-season')) {
    swipeStart = { ...touch, onFortressPhase: true, phases: FORT_PHASES };
    return;
  }
  // The transfers on Invites and Records change by swiping on a phone (Roxanne, 26 Nov).
  if (isOnInvitesOrRecords() && window.innerWidth < PHONE_WIDTH && target?.closest('.inv') && !target.closest('.leave-prompt')) {
    swipeStart = { ...touch, onFortressPhase: false };
    return;
  }
  if (window.innerWidth >= PHONE_WIDTH || view.openPage !== 'calendar' || view.isPanelOpen) return;
  if (!target?.closest('.calendar-panel')) return;
  swipeStart = { ...touch, onFortressPhase: false };
}

function endSwipe(event: TouchEvent): void {
  if (!swipeStart) return;
  const across = event.changedTouches[0].clientX - swipeStart.x;
  const down = event.changedTouches[0].clientY - swipeStart.y;
  const onFortressPhase = swipeStart.onFortressPhase;
  const phases = swipeStart.phases ?? 1;
  swipeStart = null;
  if (Math.abs(across) < SWIPE_DISTANCE || Math.abs(across) < Math.abs(down) * 1.5) return;
  // Swiping to the left brings in what comes next, as turning a page does.
  if (onFortressPhase) {
    stepFortressPhases(across < 0 ? phases : -phases);
  } else if (isOnInvitesOrRecords()) {
    if (inviteDragActive()) return;
    if (!stepTransfer(invitesContext(), across < 0 ? 1 : -1, view.openSubPage as 'invites' | 'records')) return;
    startAtTop.wholePage = true;
  } else {
    step(across < 0 ? 1 : -1);
    startAtTop.calendar = true;
  }
  draw();
}

// On a computer the arrow keys move the Phase page, as a swipe does on a phone.
function stepWithKeys(event: KeyboardEvent): void {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (!isOnFortressPhase() || event.altKey || event.ctrlKey || event.metaKey) return;
  if ((event.target as HTMLElement | null)?.closest('input, select, textarea')) return;
  stepFortressPhases(event.key === 'ArrowRight' ? 1 : -1);
  draw();
}

// On a computer a sideways scroll over the phases (a trackpad, or Shift with a mouse wheel) moves them, one phase per
// scroll, as the arrows do (Roxanne, 7 Dec: "the scroll should also work, not just the arrows").
let wheelAcross = 0;
let wheelRestsUntil = 0;
function stepWithWheel(event: WheelEvent): void {
  if (!isOnFortressPhase() || !(event.target as HTMLElement | null)?.closest('.fort-phase-row')) return;
  const across = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
  if (!across) return;
  event.preventDefault();
  if (event.timeStamp < wheelRestsUntil) return;
  wheelAcross += across;
  if (Math.abs(wheelAcross) < 60) return;
  stepFortressPhases(wheelAcross > 0 ? 1 : -1);
  wheelAcross = 0;
  // One scroll moves one phase: what is left of the same scroll is let go.
  wheelRestsUntil = event.timeStamp + 450;
  draw();
}

// ---------- The phone's own back ----------
// Every place the site's own Back would take you from is written into the browser's
// history, so the phone's back (or the browser's) does what the site's Back does
// instead of leaving the site. Moving between sections is not written in: the phone's
// back never goes from one section to another; sections are opened by tapping them.
//
// How deep you are: on a phone the day's panel over the calendar is one step; an event
// opened from a day's timeline is one more, on a computer as well, because it has its
// own way back to the day there too.
function isOnPreparation(): boolean {
  return view.openPage === 'event' && currentEventTypeId() === 'svs' && openSubPageId() === 'preparation';
}
function backLevel(): number {
  // Invites and Records: each pop-up, Details or profile open over the page is a step.
  if (isOnInvitesOrRecords()) return invitesOverlayCount();
  // The leaderboards' list is one step above the page.
  if (isOnLeaderboards()) return view.filtersOpen ? 1 : 0;
  if (view.openPage === 'state' && view.openSubPage === 'results') return view.resultHistory ? 1 : 0;
  if (view.openPage === 'alliance' && view.openSubPage === 'results') return (view.resultHistory ? 1 : 0) + (view.filtersOpen ? 1 : 0);
  if (view.openPage === 'submissions') return view.openSubmission ? 1 : 0;
  // SvS Preparation: the calculator opened over the screen and each pop-up are steps (her, 26 Dec 00:28).
  if (isOnPreparation()) return prepOpenLayers();
  if (view.openPage !== 'calendar') return 0;
  // Open filters are one step above whatever is under them, so back closes them first.
  const filters = view.filtersOpen ? 1 : 0;
  const isPhone = window.innerWidth < PHONE_WIDTH;
  // On a phone a closed panel is the calendar itself, whatever was open in it.
  if (isPhone && !view.isPanelOpen) return filters;
  let level = isPhone ? 1 : 0;
  if (view.openEventKey && view.openedFromDay !== null) level += 1;
  return level + filters;
}

// A place in the phone's back: the page, its part and what is open in it. Back goes to the
// page before, as on any site, never out of the site while there is one (Roxanne, 26 Nov:
// "phone back should actually go to the previous page").
function placeKey(): string {
  return `${view.openPage}|${view.openSubPage}|${backLevel()}`;
}

function pageOfKey(key: string): string {
  return key.slice(0, key.lastIndexOf('|'));
}

function levelOfKey(key: string): number {
  return Number(key.slice(key.lastIndexOf('|') + 1)) || 0;
}

// What is put back when the phone's back lands on a place.
function placeSnapshot() {
  return {
    openPage: view.openPage, openSubPage: view.openSubPage, isPanelOpen: view.isPanelOpen,
    chosenDay: view.chosenDay, openEventKey: view.openEventKey, openEventDay: view.openEventDay,
    openedFromDay: view.openedFromDay, tappedKey: view.tappedKey,
    // A minute that is not a number cannot be written into the history, so it is kept
    // as null and read back as not a number.
    tappedMinute: Number.isNaN(view.tappedMinute) ? null : view.tappedMinute,
    pickedRowKey: view.pickedRowKey, pickedYearRun: view.pickedYearRun,
    // My alliance › Results: an event's history is a step, so the phone's own back returns from it (her, 15 Dec 05:03).
    resultHistory: view.resultHistory,
    openSubmission: view.openSubmission
  };
}
type PlaceSnapshot = ReturnType<typeof placeSnapshot>;

// The places in the history, in order, and where we are in them.
const placeKeys: string[] = [];
let placeIndex = 0;
// Set when the site's own Back stepped the history back itself, so arriving there
// changes nothing on screen.
let isSteppingBackOurselves = false;

// The address of what is on screen, so it can be shared: the section, the picked day
// and the open event. "?event=...&day=2026-11-27" opens that event from that day.
function placeAddress(): string {
  const parts = new URLSearchParams();
  if (view.openPage !== 'calendar') parts.set('page', view.openPage);
  if (view.openSubPage) parts.set('sub', view.openSubPage);
  if (view.openPage === 'calendar') {
    if (view.openEventKey) {
      parts.set('event', view.openEventKey);
      parts.set('day', textFromDay(view.openEventDay));
    } else if (view.chosenDay !== todayNumber()) {
      parts.set('day', textFromDay(view.chosenDay));
    }
  }
  const query = parts.toString();
  return window.location.pathname + (query ? '?' + query : '');
}

// Opening the site from a shared address: its section, its day and its event.
function openSharedAddress(): void {
  const parts = new URLSearchParams(window.location.search);
  const page = parts.get('page');
  // The profile is not one of the sections, but a reload keeps it open too.
  if (page && (pageById(page) || page in ACCOUNT_PAGES)) view.openPage = page;
  const sub = parts.get('sub');
  if (sub) view.openSubPage = sub;
  // A reload on a phone opens the calendar itself, never the day or event that filled the
  // screen before (owner, 25 Nov); a shared address still opens them.
  const navigation = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'reload' && window.innerWidth < PHONE_WIDTH) return;
  const day = dayFromText(parts.get('day') ?? '');
  if (!Number.isNaN(day)) {
    view.chosenDay = day;
    view.focusDay = day;
    view.isPanelOpen = true;
  }
  const eventKey = parts.get('event');
  if (eventKey) {
    view.openEventKey = eventKey;
    view.openEventDay = Number.isNaN(day) ? todayNumber() : day;
    view.isPanelOpen = true;
    view.scrollsToMarkedRow = true;
  }
}

function syncHistory(): void {
  const key = placeKey();
  if (!placeKeys.length) {
    placeKeys.push(key);
    history.replaceState({ placeIndex: 0, place: placeSnapshot() }, '', placeAddress());
    return;
  }
  if (key === placeKeys[placeIndex]) {
    // Same place, something else in it (another day, another event): kept up to date
    // so the phone's back returns to it as it was.
    history.replaceState({ placeIndex, place: placeSnapshot() }, '', placeAddress());
    return;
  }
  // The site's own Back (or a close) took us to a place we came through on this page (one
  // step back, or more: on a phone Back closes the whole panel), so the history steps back
  // to it too. Otherwise the phone's back would reopen what was just closed. Another page
  // is always a new step, even one visited before.
  const earlier = placeKeys.lastIndexOf(key, placeIndex - 1);
  const samePageSince = earlier >= 0 && placeKeys.slice(earlier, placeIndex + 1).every(one => pageOfKey(one) === pageOfKey(key));
  if (placeIndex > 0 && earlier >= 0 && samePageSince) {
    isSteppingBackOurselves = true;
    history.go(earlier - placeIndex);
    return;
  }
  placeIndex += 1;
  placeKeys.length = placeIndex;
  placeKeys.push(key);
  history.pushState({ placeIndex, place: placeSnapshot() }, '', placeAddress());
}

// A page the phone's back (or forward) lands on, as it was left.
function goToPlace(place: PlaceSnapshot): void {
  Object.assign(view, place, { tappedMinute: place.tappedMinute === null ? NaN : place.tappedMinute });
  placeKeys[placeIndex] = placeKey();
  startAtTop.wholePage = true;
  draw();
}

function returnToPlace(event: PopStateEvent): void {
  const state = event.state as { placeIndex: number; place: PlaceSnapshot } | null;
  if (!state) return;
  const isGoingBack = state.placeIndex < placeIndex;
  placeIndex = state.placeIndex;
  if (isSteppingBackOurselves) {
    isSteppingBackOurselves = false;
    history.replaceState({ placeIndex, place: placeSnapshot() }, '', placeAddress());
    return;
  }
  const place = state.place;
  const targetKey = placeKeys[placeIndex] ?? `${place.openPage}|${place.openSubPage}|0`;
  const otherPage = place.openPage !== view.openPage || place.openSubPage !== view.openSubPage;
  if (otherPage) {
    // Leaving Invites with changes not saved asks first; the history stays on Invites
    // until the answer.
    if (view.openPage === 'transfers' && view.openSubPage === 'invites') {
      const target = place;
      const mayGo = invitesMayLeave(() => { goToPlace(target); });
      if (!mayGo) {
        placeIndex += 1;
        placeKeys.length = placeIndex;
        placeKeys.push(placeKey());
        history.pushState({ placeIndex, place: placeSnapshot() }, '', placeAddress());
        draw();
        return;
      }
    }
    // Another page: it comes back as it was left.
    while (closeInvitesOverlays()) { /* everything open over Invites closes */ }
    goToPlace(place);
    return;
  }
  if (isGoingBack) {
    // Going back does exactly what the site's own Back does, and nothing more: an
    // event opened from a day goes back to that day, and otherwise the panel closes
    // and the calendar shows. The picked day and the open section stay as they are.
    // On Invites and Records it closes what is open over the page, the top one first.
    const targetLevel = levelOfKey(targetKey);
    while (backLevel() > targetLevel) {
      if (isOnInvitesOrRecords()) {
        if (!closeInvitesOverlays()) break;
      } else if (isOnPreparation()) {
        if (!prepCloseLayer()) break;
      } else if (view.filtersOpen) {
        view.filtersOpen = false;
      } else if (view.resultHistory) {
        view.resultHistory = '';
      } else if (view.openSubmission) {
        view.openSubmission = '';
      } else if (view.openEventKey && view.openedFromDay !== null) {
        view.openEventKey = null;
        view.pickedRowKey = null;
        view.openedFromDay = null;
      } else {
        view.isPanelOpen = false;
        break;
      }
    }
  } else if (place.openPage === view.openPage) {
    // The browser's forward, inside the same section: that place as it was.
    Object.assign(view, place, {
      tappedMinute: place.tappedMinute === null ? NaN : place.tappedMinute
    });
  }
  // After a reload the list starts again, while the browser still holds the places
  // from before it, so the place we land on is written into the list here.
  placeKeys[placeIndex] = placeKey();
  startAtTop.panel = true;
  draw();
}

// The top bar as it looks before anything has loaded, used when something goes wrong.
function problemBar(): string {
  return topBar({
    stateNumber: STATE_NUMBER, openPage: view.openPage,
    eventLabel: PAGES[3].label, playerName: null, accountMenu: null, eventTypeId: null
  });
}

// Reading the groups of the dates on screen, then drawing with them.
// The state whose group is followed, typed in rather than picked, because it can be
// any state in the game.
async function openPredictionDates(): Promise<void> {
  transferGroups = await loadTransferGroups(shownPredictionDates()).catch(() => []);
  draw();
}

// The battle days across every transfer date there is, read once.
function rememberBattleDays(): void {
  if (!transferDates.length || !expandOptions) return;
  const first = dayFromText(transferDates[0]) - 40;
  const last = dayFromText(transferDates[transferDates.length - 1]) + 40;
  svsBattleDays = new Set();
  sunfireDays = new Set();
  for (const run of buildOccurrences(first, last, transferFollows, expandOptions)) {
    if (run.eventTypeId === 'svs-battle') svsBattleDays.add(run.startDay);
    if (run.eventTypeId === 'sunfire') sunfireDays.add(run.startDay);
  }
}

async function start(): Promise<void> {
  watchBrokenPictures();
  const app = document.getElementById('app');
  if (!app) throw new Error('The page is missing its #app element.');
  app.className = 'app';
  installIconFallback();
  setAttendanceIsAsked(() => svsCastle() !== null);

  // The page is drawn at once from the copy this device kept of the last start, then again from the fresh reads
  // (Roxanne, 10 Dec: an empty background for 3 seconds on a reload; "Load them in the background", 18:26).
  type FirstReads = [Schedule[], Awaited<ReturnType<typeof loadDateChanges>>, [string, string][], Alliance[], FortAssignment[], RallyLead[], string[],
    { date: string; generation: number }[], Transfer[], SignedInPerson | null];
  type SecondReads = [BuffAllocation[], Invite[], TransferGroup[] | null, TransferGroup[] | null];
  // The first reads put in place; gives back the transfer date the second reads need.
  const useFirstReads = ([loadedSchedules, changes, settingPairs, loadedAlliances, loadedForts, loadedLeads, loadedDates,
    loadedGenerations, loadedWindows, signedIn]: FirstReads): string => {
    const settings = new Map(settingPairs);
    alliances = loadedAlliances;
    rememberAlliances(alliances);
    person = signedIn;
    setSignInWays(person?.signInWays ?? []);
    keepReadsFor(person?.userId ?? null);

    schedules = loadedSchedules;
    transferFollows = settings.get('transferFollows') === 'sunfire' ? 'sunfire' : 'svs';
    firstFortBattleDay = dayFromText(settings.get('fortressSeasonStart') ?? '');
    fortAssignments = loadedForts;
    setFortRewardsGeneration(Number(settings.get('fortRewardsGeneration') ?? ''));
    rallyLeads = loadedLeads;
    transferDates = loadedDates;
    setGenerationSteps(loadedGenerations);
    transfers = loadedWindows;
    // The runs are worked out from these, so they are set before the battle days are
    // read; without them every transfer followed neither battle and the SvS and
    // Sunfire filters emptied the page.
    expandOptions = calendarOptions(loadedSchedules, changes);
    rememberBattleDays();
    // The kept choices come before the transfer dates on screen, which follow the
    // Transfers page's SvS and Sunfire switches.
    applyKeptChoices();
    openSharedAddress();
    setOpenPointRows(view.openPointRows);
    // The predictions open on the next transfer of the kind shown, or the last one there is.
    const todayText = textFromDay(todayNumber());
    const shownDates = datesInFilter();
    view.predictionFirstDate = shownDates.find(date => date >= todayText) ??
      shownDates[shownDates.length - 1] ?? '';
    const comingDate = currentTransferDate(allTransferDates(), Date.now()) ||
      (transferDates.find(one => one >= todayText) ?? '');
    return comingDate;
  };
  const useSecondReads = ([loadedBuffs, loadedCandidates, loadedComingGroups, loadedGroups]: SecondReads, comingDate: string): void => {
    buffAllocations = loadedBuffs;
    invites = loadedCandidates;
    if (loadedComingGroups) {
      const ours = groupOfState(bigGroupsOf(loadedComingGroups), Number(STATE_NUMBER));
      if (comingDate) ourGroupByDate.set(comingDate, ours ? `${ours.fromState}–${ours.toState}` : null);
    }
    if (loadedGroups) transferGroups = loadedGroups;
  };
  // The last start's reads, kept under the person who was signed in then (none for a guest's first visit).
  const lastPerson = (() => { try { return localStorage.getItem('state-hub:last-person') ?? ''; } catch { return ''; } })();
  keepReadsFor(lastPerson || null);
  const keptFirst = keptRead<FirstReads>('start:first');
  const keptSecond = keptRead<SecondReads>('start:second');
  let drawnFromKept = false;
  try {
    if (keptFirst && keptSecond) {
      useSecondReads(keptSecond, useFirstReads(keptFirst));
      startListening();
      draw();
      drawnFromKept = true;
    }
  } catch { drawnFromKept = false; }

  try {
    // Everything the site needs is read at once rather than one after another: each read
    // is a trip to the database, and in a row they made every reload slow.
    const first = await Promise.all([
      loadSchedules(), loadDateChanges(), loadSettings(),
      // Alliance names are wanted on bars and panels, but nothing stops without them.
      loadAlliances().catch(() => []),
      // The board is wanted only when that page is opened, but it is small and the
      // page is drawn from one place, so it is read once here.
      loadFortAssignments().catch(() => []),
      loadRallyLeads().catch(() => []),
      loadTransferDates().catch(() => []),
      // The state's hero generation on each transfer date, for the heroes named in texts.
      loadGenerationsOfState(Number(STATE_NUMBER)).catch(() => []),
      loadTransfers().catch(() => []),
      // Who is signed in, with the choices kept with their login. Their alliance follows
      // the account they are on, once the game has been read for it (drawPage).
      signedInPerson().catch(() => null)
    ]);
    const firstReads: FirstReads = [first[0], first[1], Array.from(first[2].entries()), first[3], first[4], first[5], first[6], first[7],
      first[8], first[9]];
    const comingDate = useFirstReads(firstReads);
    // What depends on the first reads, again all at once.
    const secondReads: SecondReads = await Promise.all([
      loadBuffAllocations(fortAssignments.map(one => one.id)).catch(() => []),
      loadInvites().catch(() => []),
      comingDate ? loadTransferGroups([comingDate]).catch(() => []) : Promise.resolve(null),
      view.predictionFirstDate ? loadTransferGroups(shownPredictionDates()).catch(() => []) : Promise.resolve(null)
    ]);
    useSecondReads(secondReads, comingDate);
    // Kept for the next start, under whoever is signed in now.
    try { localStorage.setItem('state-hub:last-person', person?.userId ?? ''); } catch { /* the page works without it */ }
    keepRead('start:first', firstReads);
    keepRead('start:second', secondReads);
    if (!drawnFromKept) startListening();
    draw();
  } catch (problem) {
    if (drawnFromKept) return;
    const message = problem instanceof Error ? problem.message : String(problem);
    app.innerHTML = problemBar() + '<main class="page">' + problemPanel(message) + '</main>';
  }
}

// What the page listens to, set once whichever reads draw it first.
function startListening(): void {
  {
    document.addEventListener('click', handleClicks);
    setBattleRedraw(draw);
    // SvS Plan and Battle map: a field left or a choice picked in a draft.
    document.addEventListener('change', event => { if (event.target instanceof HTMLElement) battleChange(event.target); });
    // The Tyrant Schedule's Next countdown, in minutes and seconds, every second (her, 12 Dec 08:19). Each keeps the
    // page's own now (a test time too) as its start.
    const startedAt = Date.now();
    // A countdown that reaches 0 draws the page again, once for each moment, so the timeline moves on by itself (her,
    // 20 Dec 16:34: "when the timer hits 0 it gets stuck"); not while her test time stands in for now.
    const redrawnAt = new Set<string>();
    setInterval(() => {
      let reachedZero = false;
      for (const element of Array.from(document.querySelectorAll<HTMLElement>('[data-ts-countdown]'))) {
        // The real clock to the second; her test time counts on from the moment it stands for.
        const testing = typeof (window as any).TS_TEST_MINUTE === 'number';
        const pageNow = testing ? Number(element.dataset.tsOffset) + (Date.now() - Number(element.dataset.tsShownAt || (element.dataset.tsShownAt = String(Date.now())))) : Date.now();
        const seconds = Math.max(0, Math.round((Number(element.dataset.tsCountdown) - pageNow) / 1000));
        const hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds % 3600 / 60), rest = seconds % 60;
        element.textContent = hours ? `${hours}h ${minutes}m ${rest}s` : `${minutes}m ${rest}s`;
        // The last 3 minutes: the row is lit, so the next action gets announced (her, 12 Dec 08:22).
        element.closest('.ts-brow')?.classList.toggle('ts-soon', seconds <= 180);
        const moment = element.dataset.tsCountdown ?? '';
        if (seconds === 0 && !redrawnAt.has(moment) && !testing) {
          redrawnAt.add(moment);
          reachedZero = true;
        }
      }
      if (reachedZero) draw();
    }, 1000);
    void startedAt;
    // Her test slider on the Tyrant Schedule (12 Dec): the clock under it follows while it moves; the page when let go.
    document.addEventListener('input', event => {
      const slider = event.target instanceof HTMLInputElement && event.target.matches('[data-ts-slider]') ? event.target : null;
      const clock = slider?.parentElement?.querySelector('[data-ts-slider-clock]');
      if (slider && clock) clock.textContent = (slider.dataset.tsWords ?? '').split(',')[Number(slider.value)] ?? '';
    });
    document.addEventListener('change', event => {
      // The test switch by the tabs: shows the test slider; off, the page is at the real time again.
      if (event.target instanceof HTMLInputElement && event.target.matches('[data-ts-test]')) {
        (window as any).TS_TEST_ON = event.target.checked;
        if (!event.target.checked) delete (window as any).TS_TEST_MINUTE;
        draw();
      }
      if (event.target instanceof HTMLInputElement && event.target.matches('[data-ts-slider]')) {
        // The step picked, as minutes after the event's start.
        (window as any).TS_TEST_MINUTE = Number((event.target.dataset.tsSteps ?? '').split(',')[Number(event.target.value)]); draw();
      }
    });
    document.addEventListener('click', event => {
      const target = event.target instanceof Element ? event.target : null;
      const view = target?.closest<HTMLElement>('[data-ts-view]');
      if (view) { (window as any).TS_BATTLE_VIEW = view.dataset.tsView; draw(); }
      if (target?.closest('[data-ts-slider-off]')) { delete (window as any).TS_TEST_MINUTE; draw(); }
      // Timeline › Settings: open or close it, tick an alliance's Level 6, or close it with a click elsewhere.
      const six = target?.closest<HTMLElement>('[data-ts-six]')?.dataset.tsSix;
      if (six === 'open') { workChoices.set('ts-six', workChoices.get('ts-six') === 'open' ? '' : 'open'); draw(); }
      else if (six?.startsWith('tick|')) void tickLevelSix(Number(six.split('|')[1]), six.split('|')[2] === 'yes');
      else if (workChoices.get('ts-six') === 'open' && !target?.closest('.ts-six-panel')) { workChoices.set('ts-six', ''); draw(); }
    });
    document.addEventListener('change', event => { if (event.target instanceof HTMLElement) fortPlaceChange(event.target); });
    // Frostdragon Tyrant's Roster: this run's qualifying power, kept for the next run.
    document.addEventListener('change', event => {
      if (event.target instanceof HTMLInputElement && event.target.matches('[data-tyrant-qualified]')) void saveTyrantQualified(event.target.value);
    });
    // A draft's name as it is typed, kept so a redraw in the middle of typing does not put the old name back.
    document.addEventListener('input', event => {
      const box = event.target;
      if (box instanceof HTMLInputElement && box.dataset.fortDraftName !== undefined) {
        fortPlans.typedName = { id: Number(box.dataset.fortDraftName), value: box.value };
        box.size = Math.max(3, box.value.length);
      }
    });
    document.addEventListener('input', event => { if (event.target instanceof HTMLElement) battleInput(event.target); });
    // Add alliance on Fortress › Leads: the tags the box matches, under it, as it is typed.
    document.addEventListener('input', event => {
      const box = event.target;
      if (!(box instanceof HTMLInputElement) || !box.matches('[data-leads-alliance-box]')) return;
      const place = document.querySelector<HTMLElement>('[data-leads-alliance-matches]');
      if (place) place.innerHTML = leadsAllianceMatches(box.value).map(one =>
        `<button type="button" class="tr-pick" data-leads-match="${escapeForPage(one.id)}">${escapeForPage(one.tag)}</button>`).join('');
    });
    document.addEventListener('keydown', event => {
      const box = event.target;
      if (event.key !== 'Enter' || !(box instanceof HTMLInputElement) || !box.matches('[data-leads-alliance-box]')) return;
      event.preventDefault();
      const found = leadsAllianceMatches(box.value);
      if (found.length) addLeadsAlliance(found[0].id);
    });
    // The search under More in the fort choices: only the alliances whose tag or name holds what is typed stay.
    document.addEventListener('input', event => {
      const box = event.target;
      if (!(box instanceof HTMLInputElement) || !box.matches('.fort-more-search')) return;
      const wanted = box.value.trim().toLowerCase();
      for (const chip of Array.from(box.closest('.fort-more')?.querySelectorAll<HTMLElement>('.fort-choice[data-fort-choose], .fort-choice[data-fort-brush]') ?? [])) {
        const alliance = alliances.find(one => (chip.dataset.fortChoose ?? chip.dataset.fortBrush) === 'holder|' + one.id);
        chip.hidden = Boolean(wanted) && !`${alliance?.tag ?? chip.textContent} ${alliance?.name ?? ''}`.toLowerCase().includes(wanted);
      }
    });
    // Add alliance in a fort's choices: Add lights up with a tag; those that differ only in capitals show beside it.
    document.addEventListener('input', event => {
      const box = event.target;
      if (!(box instanceof HTMLInputElement) || !box.matches('.fort-add-tag')) return;
      const row = box.closest('.fort-add-alliance');
      const tag = box.value.trim();
      const add = row?.querySelector<HTMLButtonElement>('[data-fort-add="add"]');
      if (add) add.disabled = !tag;
      const matches = row?.querySelector<HTMLElement>('.fort-add-matches');
      if (matches) matches.innerHTML = !tag ? '' : alliances.filter(one => one.tag.toLowerCase() === tag.toLowerCase())
        .map(one => choiceChip('holder|' + one.id, one.tag, one, false, 'data-fort-choose')).join('');
    });
    document.addEventListener('keydown', event => {
      const box = event.target;
      if (!(box instanceof HTMLInputElement) || !box.matches('.fort-add-tag') || event.key !== 'Enter') return;
      event.preventDefault();
      box.closest('.fort-add-alliance')?.querySelector<HTMLElement>('[data-fort-add="add"]')?.click();
    });
    document.addEventListener('focusin', event => { if (event.target instanceof HTMLElement) battleFocus(event.target); });
    document.addEventListener('pointerdown', battlePointerDown);
    // An ID moved to this login changes what the person sees everywhere: the page starts again.
    startLoginHelp(() => draw(), () => window.location.reload());
    startConnectLogin(() => draw());
    startSignIn(() => { if (!person && view.openPage === 'player') draw(); });
    document.addEventListener('submit', handleSubmits);
    document.addEventListener('input', filterPlayerTyping);
    // Typing a nickname keeps what is typed and lights Save; Enter saves, Escape cancels (nickname-field.ts).
    document.addEventListener('input', event => nicknameTyping(event.target));
    document.addEventListener('keydown', nicknameKey);
    setNicknameRedraw(() => draw());
    document.addEventListener('input', event => { if (event.target instanceof HTMLElement) { handleTimesTyping(event.target); handleCardTimesTyping(event.target); } });
    // Showdown's bars, horns and total follow its points as they are typed.
    document.addEventListener('input', event => {
      const form = event.target instanceof HTMLElement ? event.target.closest<HTMLFormElement>('#' + SHOWDOWN_RESULT_FORM_ID) : null;
      if (form) updateShowdownForm(form, 'showdown');
    });
    document.addEventListener('input', event => {
      if (event.target instanceof HTMLElement) handlePlayerSearchInput(event.target, playerSources);
    });
    document.addEventListener('input', event => {
      if (isOnInvitesOrRecords() && event.target instanceof HTMLElement) handleInvitesInput(event.target, invitesContext());
    });
    // Admin > Compare: a state typed in counts once its box is left or Enter is pressed; it changes the pair for everyone.
    document.addEventListener('change', event => {
      const box = event.target instanceof HTMLInputElement && event.target.matches('[data-compare-state]') ? event.target : null;
      if (!box) return;
      const typed = Number(box.value.replace(/\D/g, ''));
      const pair = [comparison?.row?.left_state, comparison?.row?.right_state].map(one => one ? Number(one) : null);
      const next = typed >= 1 && typed <= 9999 ? typed : null;
      const index = Number(box.dataset.compareState);
      if (pair[index] === next) return;
      pair[index] = next;
      askForComparison(pair[0], pair[1]);
      draw();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Enter' && event.target instanceof HTMLInputElement && event.target.matches('[data-compare-state]')) event.target.blur();
    });
    // A pop-up from the bottom of a phone closes when dragged down (sheet-drag.ts), unless a row is being moved in it.
    watchSheetDrags(() => boardDragActive() || inviteDragActive());
    // Dragging boards in the leaderboards' list.
    document.addEventListener('pointerdown', event => { if (isOnLeaderboards() && view.filtersOpen) startBoardDrag(event); });
    document.addEventListener('pointermove', moveBoardDrag, { passive: false });
    document.addEventListener('touchmove', event => { if (boardDragActive() && isOnLeaderboards()) event.preventDefault(); }, { passive: false });
    const dropBoard = () => {
      const part = endBoardDrag();
      if (part) { dropLeaderboard(part); draw(); }
    };
    document.addEventListener('pointerup', dropBoard);
    document.addEventListener('pointercancel', dropBoard);
    // Moving players on the Invites lists.
    document.addEventListener('pointerdown', event => { if (isOnInvitesOrRecords()) startInviteDrag(event, invitesContext()); });
    document.addEventListener('pointermove', moveInviteDrag, { passive: false });
    document.addEventListener('touchmove', event => { if (inviteDragActive()) event.preventDefault(); }, { passive: false });
    document.addEventListener('pointerup', () => { if (isOnInvitesOrRecords()) endInviteDrag(invitesContext()); });
    document.addEventListener('pointercancel', () => { if (isOnInvitesOrRecords()) endInviteDrag(invitesContext()); });
    // An SvS being edited works out its totals and results as the numbers are typed in.
    const svsEditorOf = (target: EventTarget | null) =>
      target instanceof HTMLElement ? target.closest<HTMLFormElement>('#' + SVS_EDIT_FORM_ID) : null;
    // Every time and duration box: pairs of digits between colons that stay in place (time-field.ts).
    document.addEventListener('input', event => { if (event.target instanceof HTMLElement) handleTimeFieldInput(event.target); });
    document.addEventListener('focusin', event => { if (event.target instanceof HTMLElement) handleTimeFieldFocus(event.target); });
    document.addEventListener('focusout', event => { if (event.target instanceof HTMLElement) handleTimeFieldBlur(event.target); });
    document.addEventListener('keydown', handleTimeFieldKeys);
    document.addEventListener('paste', handleTimeFieldPaste);
    for (const kind of ['input', 'change'] as const) {
      document.addEventListener(kind, event => {
        const form = svsEditorOf(event.target);
        if (form) updateSvsEditor(form);
      });
    }
    // A newer version gone live: reloaded in the background, offered on screen; never
    // reloaded by itself while something is being edited.
    const isEditingNow = () => view.editing !== null || view.fortressEditing || fortPhaseEdit.isOpen || (view.openPage === 'player' && PLAYER_PARTS.some(partHasChanges));
    watchForNewVersion(isEditingNow);
    // Closing or reloading the tab with changes not saved: the browser asks in its own words.
    window.addEventListener('beforeunload', event => {
      if (view.openPage === 'player' && PLAYER_PARTS.some(partHasChanges)) event.preventDefault();
    });
    document.addEventListener('keydown', lineUpKeys);
    document.addEventListener('keydown', leavePlayerFieldOnEnter);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      setAccountMenu(false);
      // Escape closes Add player's panel and Add alliance's list too.
      if (workChoices.get('tyrant-add-player') === 'yes' || workChoices.get('tyrant-adding') === 'yes') {
        closeAddPlayer(); workChoices.set('tyrant-adding', ''); draw(); }
    });
    // The profile's names and board names are sized to their columns once drawn, and again
    // when the window changes width or the site's fonts arrive.
    window.addEventListener('resize', () => { if (view.openPage === 'player') fitPlayerPage(); });
    // Invites and Records draw only the phone's or the computer's parts, so crossing from
    // one to the other draws them again.
    let invitesOnComputer = window.innerWidth >= 1000;
    window.addEventListener('resize', () => {
      const now = window.innerWidth >= 1000;
      if (now !== invitesOnComputer && isOnInvitesOrRecords()) draw();
      invitesOnComputer = now;
    });
    void document.fonts?.ready.then(() => { if (view.openPage === 'player') fitPlayerPage(); });
    document.addEventListener('touchstart', startSwipe, { passive: true });
    document.addEventListener('touchend', endSwipe, { passive: true });
    document.addEventListener('keydown', stepWithKeys);
    document.addEventListener('wheel', stepWithWheel, { passive: false });
    window.addEventListener('popstate', returnToPlace);
    startKeyboardLift();
    // The site puts every scroll back itself; the browser's own would jump to the top
    // whenever the history steps back.
    history.scrollRestoration = 'manual';
    // A new day (her, 13 Dec: at 00:33 UTC the calendar still marked the 12th): the page is drawn again once the
    // date changes, unless something is open or being edited; then at the next check.
    let drawnDay = todayNumber();
    const drawIfNewDay = () => {
      if (todayNumber() === drawnDay) return;
      if (document.querySelector('.app.sheet-open, .editing, .dragging, .leave-prompt')) return;
      drawnDay = todayNumber();
      draw();
    };
    // The installed app cannot be reloaded (her, 16 Dec): coming back to it after a while reads the forts again, so a
    // plan published meanwhile shows without a reload.
    let hiddenAt = 0;
    // The person's messages, the results sent to them and the battle plans, read again on coming back and every two
    // minutes while the page is open; drawn once nothing is being typed or asked.
    const freshenMessages = async () => {
      if (!person || document.visibilityState === 'hidden') return;
      const before = JSON.stringify([tableRows.get('player_inbox'), tableRows.get('result_submissions')]);
      await rereadTables('player_inbox', 'result_submissions');
      return before !== JSON.stringify([tableRows.get('player_inbox'), tableRows.get('result_submissions')]);
    };
    const isBusy = () => Boolean(document.querySelector('.editing, .dragging, .leave-prompt')) ||
      Boolean(document.activeElement?.matches('input, textarea, select, [contenteditable="true"]'));
    // Everything else the page keeps from when it was opened (her, 29 Dec 08:44: "i want everything else fixed"): the calendar,
    // alliances and transfers are read again here, and each list as soon as the open page asks for it. Until they arrive
    // the page stays as it is. Someone typing or editing is left alone; it is done at the next check after they finish.
    let readAt = Date.now();
    let isBehind = false;
    const freshenPage = async () => {
      if (document.visibilityState === 'hidden' || isBusy() || isEditingNow()) { isBehind = true; return; }
      isBehind = false;
      try {
        const [loadedSchedules, changes, loadedAlliances] = await Promise.all([loadSchedules(), loadDateChanges(), loadAlliances(), reloadTransfers()]);
        if (isBusy() || isEditingNow()) { isBehind = true; return; }
        schedules = loadedSchedules;
        expandOptions = calendarOptions(loadedSchedules, changes);
        rememberBattleDays();
        alliances = loadedAlliances;
        rememberAlliances(alliances);
        freshTables.clear();
        readAt = Date.now();
        drawQuietly();
      } catch { isBehind = true; }
    };
    window.addEventListener('focus', () => { if (Date.now() - readAt > 300000) void freshenPage(); });
    window.setInterval(() => { void freshenMessages().then(isChanged => { if (isChanged && !isBusy()) drawQuietly(); }).catch(() => undefined); }, 120000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
      drawIfNewDay();
      if (hiddenAt && Date.now() - hiddenAt > 3000) {
        void Promise.all([freshenMessages(), freshenBattles()]).then(() => { if (!isBusy()) drawQuietly(); }).catch(() => undefined);
      }
      if (hiddenAt && Date.now() - readAt > 60000) void freshenPage();
      if (hiddenAt && Date.now() - hiddenAt > 15000 && !document.querySelector('.editing, .dragging, .leave-prompt')) {
        void rereadTables('fort_assignments', 'rally_leads', 'buff_allocations').then(() => drawQuietly());
      }
    });
    // The clock in the top bar, and the bars when the window changes width.
    window.setInterval(() => {
      drawIfNewDay();
      if (isBehind) void freshenPage();
      const clock = document.getElementById('clockTime');
      if (clock) clock.textContent = gameClockText(nowMinute());
      // The countdown on Invites, while nothing is being typed or moved there.
      if (isOnInvitesOrRecords() && !document.querySelector('.inv .leave-prompt:not(.sheet-wrap), .inv.editing, .inv.dragging')) draw();
    }, 30000);
    // The bars and the cards are measured on their letters, so they are laid out again
    // when the window changes width and when the site's font has arrived (the page is
    // often drawn before it has, in a stand-in font of another width).
    const layOutCalendarAgain = () => {
      fitNextTiles(document);
      const panel = document.querySelector<HTMLElement>('.calendar-panel');
      if (!panel || view.calendarView === 'year') return;
      layoutBars(panel);
    shortenDayNames(panel);
      fitBarLabels(panel);
      sizeLanes(panel);
    };
    window.addEventListener('resize', layOutCalendarAgain);
    // With a mouse, the wheel also moves rows that scroll only sideways.
    letWheelScrollSidewaysRows();
    // My alliance › Results: a panel that opens or closes a list (Members) grows or shrinks, so the panels under it
    // are placed again instead of being drawn over (her, 14 Dec 00:37).
    document.addEventListener('toggle', event => {
      // A list opened inside a banner (the Championship's Ranking details) makes the banner taller: drawn again.
      const card = event.target instanceof Element ? event.target.closest('.foundry-result') : null;
      if (card) drawFoundryResults(card);
      const box = event.target instanceof Element ? event.target.closest('[data-result-panels]') : null;
      if (box?.parentElement) layOutResultPanels(box.parentElement, false);
    }, true);
    // The dots between a timeline's points follow its rows' heights.
    window.addEventListener('resize', () => { layOutTimelineDots(document); drawFoundryResults(document); fitPrepNames(document); layOutResultPanels(document); sizeLabelSlots(document); fitRewardLabels(document.body); placeRewardLines(document); });
    void document.fonts?.ready.then(() => layOutTimelineDots(document));
    // On a phone the day names stay under the top bar while the weeks scroll; they take
    // the bar's tone only once they are held there.
    const holdDayNames = () => {
      const bar = document.querySelector<HTMLElement>('.top-bar');
      const height = bar ? bar.getBoundingClientRect().height : 0;
      document.documentElement.style.setProperty('--top-bar-height', height + 'px');
      const onPhone = window.innerWidth < 1000;
      // On a phone the page's background travels with the page (tokens.css). Whatever paints it over what scrolls under
      // (the top bar, a held row) is told where it stands on the page, so it paints the piece that lies behind it.
      const backgroundTravels = onPhone && typeof CSS !== 'undefined' && CSS.supports('width', 'hypot(1px, 1px)');
      for (const painted of Array.from(document.querySelectorAll<HTMLElement>(
        '.top-bar, .page > .toolbar, .page > .section-nav, .calendar-panel .weekday-names, .calendar-panel .held-dates'))) {
        if (!backgroundTravels) {
          for (const name of ['--page-x', '--page-y', '--page-height']) painted.style.removeProperty(name);
          continue;
        }
        const box = painted.getBoundingClientRect();
        painted.style.setProperty('--page-x', (box.left + window.scrollX) + 'px');
        painted.style.setProperty('--page-y', (box.top + window.scrollY) + 'px');
        painted.style.setProperty('--page-height', box.height + 'px');
      }
      // On a phone the Next up tiles above the calendar get smaller and fade as they
      // scroll away (owner, 25 Nov), in every view.
      const tiles = document.querySelector<HTMLElement>('.page > .calendar-layout .next-up');
      if (tiles) {
        const gone = onPhone ? Math.min(1, Math.max(0, window.scrollY / Math.max(1, tiles.offsetHeight + 14))) : 0;
        tiles.style.transform = gone ? `scale(${1 - 0.15 * gone})` : '';
        tiles.style.opacity = gone ? String(1 - gone) : '';
      }
      // The tabs' row of the other pages stays under the top bar too; on a phone it takes the page's tone only once it
      // is held there, as the Calendar's row does (Roxanne, 8 Dec: the top bar and the row under it stay in place on
      // every page).
      const tabsRow = document.querySelector<HTMLElement>('.page > .section-nav');
      if (tabsRow) tabsRow.classList.toggle('stuck', onPhone && tabsRow.getBoundingClientRect().top <= height + 0.5);
      // Under the held tabs a card's glass is gone 1.5rem below them, where its text starts to fade (shell.css), and
      // comes back over the 4rem under that (tokens.css, --glass-cut).
      const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const glassGoneAt = tabsRow && tabsRow.classList.contains('stuck') ? tabsRow.getBoundingClientRect().bottom + 1.5 * rootSize : null;
      for (const card of Array.from(document.querySelectorAll<HTMLElement>('.page .glass'))) {
        const box = glassGoneAt === null ? null : card.getBoundingClientRect();
        if (box && box.top < glassGoneAt! + 4 * rootSize && box.bottom > 0) card.style.setProperty('--glass-cut', (glassGoneAt! - box.top) + 'px');
        else if (card.style.getPropertyValue('--glass-cut')) card.style.removeProperty('--glass-cut');
      }
      const names = document.querySelector<HTMLElement>('.calendar-panel .weekday-names');
      if (!names) return;
      // On a phone the calendar's controls stay under the top bar too, and the day names under them.
      const toolbar = document.querySelector<HTMLElement>('.page > .toolbar');
      const toolbarHeight = onPhone && toolbar ? toolbar.getBoundingClientRect().height : 0;
      document.documentElement.style.setProperty('--toolbar-height', toolbarHeight + 'px');
      if (toolbar) toolbar.classList.toggle('stuck', onPhone && toolbar.getBoundingClientRect().top <= height + 0.5);
      names.classList.toggle('stuck', onPhone && names.getBoundingClientRect().top <= height + toolbarHeight + 5.5);
      // The held dates: the week whose dates have scrolled up to the day names shows its
      // numbers there, until the next week's dates reach them.
      const weeks = names.parentElement?.querySelector<HTMLElement>('.weeks');
      const held = weeks?.querySelector<HTMLElement>('.held-dates');
      if (!weeks || !held) return;
      if (!weeks.dataset.holdsDates) {
        weeks.dataset.holdsDates = 'yes';
        weeks.addEventListener('scroll', holdDayNames, { passive: true });
      }
      // Measured to the fraction of a pixel, so no sliver of the weeks shows between the
      // day names and the dates.
      // On a computer the held dates sit at the top of the weeks' own box: a phone value left
      // behind (the page zoomed in to a phone's width and back) would hold them mid-calendar.
      if (onPhone) document.documentElement.style.setProperty('--held-dates-top', (height + toolbarHeight + 5 + names.getBoundingClientRect().height) + 'px');
      else document.documentElement.style.removeProperty('--held-dates-top');
      const line = onPhone ? names.getBoundingClientRect().bottom : weeks.getBoundingClientRect().top;
      let passedWeek: HTMLElement | null = null;
      // A week counts once its own dates start to pass under the held ones, so the held
      // dates always name the week whose bars are just under them.
      const heldHeight = held.offsetHeight;
      for (const row of Array.from(weeks.querySelectorAll<HTMLElement>('.week-row'))) {
        if (row.getBoundingClientRect().top < line + heldHeight - 0.5) passedWeek = row;
      }
      // At the very top nothing has passed yet: the first week shows its own dates.
      const first = weeks.querySelector<HTMLElement>('.week-row');
      if (passedWeek === first && first && first.getBoundingClientRect().top >= line - 0.5) passedWeek = null;
      held.classList.toggle('showing', passedWeek !== null);
      // The held week's own dates hide, so its dates are never seen twice (owner, 25 Nov).
      for (const row of Array.from(weeks.querySelectorAll<HTMLElement>('.week-row'))) row.classList.toggle('dates-held', row === passedWeek);
      if (!passedWeek) return;
      const days = Array.from(passedWeek.querySelectorAll<HTMLElement>('.day-box'));
      Array.from(held.querySelectorAll<HTMLElement>('.held-date')).forEach((cell, column) => {
        const day = days[column];
        if (!day) return;
        cell.dataset.day = day.dataset.day ?? '';
        cell.classList.toggle('other-month', day.classList.contains('other-month'));
        cell.classList.toggle('today', day.classList.contains('today'));
        const number = cell.querySelector('.day-number');
        if (number) number.textContent = day.querySelector('.day-number')?.textContent ?? '';
      });
    };
    window.addEventListener('scroll', holdDayNames, { passive: true });
    window.addEventListener('resize', holdDayNames);
    // On a phone the ways back to the left or right float at the middle of the screen's edge (predictions.css): shown
    // while the page scrolls or is swiped and for 2 seconds after, then they fade (Roxanne, 9 Dec), and when one first
    // comes up. A tap never wakes them, as a faded one woken by the press took the tap meant for the fort under it (her,
    // 26 Dec: "we are only hiding the visual part, not the functionality").
    let waysBackSleepTimer = 0;
    function wakeWaysBack(): void {
      document.documentElement.classList.add('ways-awake');
      window.clearTimeout(waysBackSleepTimer);
      waysBackSleepTimer = window.setTimeout(() => document.documentElement.classList.remove('ways-awake'), 2000);
    }
    const SWIPE_FROM = 12;
    let touchFrom: { x: number; y: number } | null = null;
    window.addEventListener('scroll', wakeWaysBack, { passive: true, capture: true });
    window.addEventListener('touchstart', event => {
      touchFrom = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }, { passive: true });
    window.addEventListener('touchmove', event => {
      const touch = event.touches[0];
      if (touchFrom && Math.hypot(touch.clientX - touchFrom.x, touch.clientY - touchFrom.y) > SWIPE_FROM) wakeWaysBack();
    }, { passive: true });
    let wayBackShown = '';
    afterEachDraw.push(() => {
      const wayBack = Array.from(document.querySelectorAll<HTMLElement>('.fort-phase-row > .next-transfer-tab, .fort-season > .next-transfer-tab, .step-way-back'))
        .map(one => one.textContent + one.className).join('|');
      if (wayBack && wayBack !== wayBackShown) wakeWaysBack();
      wayBackShown = wayBack;
    });
    afterEachDraw.push(holdDayNames);
    // Castle map names at one size on screen, shortened to their spots (battle-map.ts).
    // Maps keep where the person zoomed and dragged them, then their names are fitted to the tiles' size on screen.
    afterEachDraw.push(applyMapViews, fitMapNames, placeSpotCard, matchRulesToMap);
    let namesFitting = false;
    watchMapPanZoom(() => {
      if (namesFitting) return;
      namesFitting = true;
      requestAnimationFrame(() => { namesFitting = false; fitMapNames(); placeSpotCard(); });
    }, () => battleCarries() || hiveCarries());
    window.addEventListener('resize', () => { fitMapNames(); placeSpotCard(); matchRulesToMap(); });
    // On a narrow phone the date steps down in size until the calendar's line fits.
    const fitToolbar = () => {
      const toolbar = document.querySelector<HTMLElement>('.page > .toolbar');
      const title = toolbar?.querySelector<HTMLElement>('.period-title');
      if (!toolbar || !title) return;
      title.style.fontSize = '';
      if (window.innerWidth >= 1000) return;
      let size = parseFloat(getComputedStyle(title).fontSize);
      // The date's own box gives way first, so it is the one that shows the overflow.
      const box = title.parentElement as HTMLElement;
      const overflows = () => box.scrollWidth > box.clientWidth + 0.5 || toolbar.scrollWidth > toolbar.clientWidth + 0.5;
      while (overflows() && size > 14) { size -= 0.5; title.style.fontSize = size + 'px'; }
    };
    afterEachDraw.unshift(fitToolbar);
    window.addEventListener('resize', fitToolbar);
    document.fonts?.addEventListener('loadingdone', layOutCalendarAgain);
    void document.fonts?.ready.then(layOutCalendarAgain);
  }
}

void start();
startAppWorker();
startTabIcon();
// Redraws only once the page with its menu is drawn; before that, the first drawing picks the offer up.
watchInstall(() => { if (document.querySelector('.account-menu-wrap')) draw(); });
