import { useState } from 'react';
import { Check, Calendar, Trophy, Users } from 'lucide-react';

type GameFilter = 'All' | 'Free Fire' | 'BGMI';

interface Tournament {
  id: string;
  title: string;
  game: 'Free Fire' | 'BGMI';
  mode: string;
  prizePool: string;
  entryFee: string;
  schedule: string;
  filled: number;
  maxSlots: number;
}

const INITIAL_TOURNAMENTS: Tournament[] = [
  {
    id: 'ff-clash',
    title: 'Weekend Squad Showdown',
    game: 'Free Fire',
    mode: 'Bermuda · Squad',
    prizePool: '₹10,000',
    entryFee: '₹80 / squad',
    schedule: 'Saturday · 7:00 PM',
    filled: 38,
    maxSlots: 48,
  },
  {
    id: 'bgmi-pro',
    title: 'Night Scrims Championship',
    game: 'BGMI',
    mode: 'Erangel · Squad',
    prizePool: '₹15,000',
    entryFee: '₹100 / squad',
    schedule: 'Sunday · 8:30 PM',
    filled: 21,
    maxSlots: 25,
  },
  {
    id: 'ff-solo',
    title: 'Headshot Rush Classic',
    game: 'Free Fire',
    mode: 'Purgatory · Solo',
    prizePool: '₹3,000',
    entryFee: '₹30 / player',
    schedule: 'Friday · 9:00 PM',
    filled: 41,
    maxSlots: 48,
  },
];

export function GamingTournamentPreview({ isMobileView }: { isMobileView: boolean }) {
  const [filter, setFilter] = useState<GameFilter>('All');
  const [tournaments, setTournaments] = useState<Tournament[]>(INITIAL_TOURNAMENTS);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('');
  const [captainUid, setCaptainUid] = useState('');
  const [registeredIds, setRegisteredIds] = useState<Record<string, string>>({});

  const visibleTournaments = tournaments.filter((t) =>
    filter === 'All' ? true : t.game === filter,
  );

  const handleConfirmSlot = (e: React.FormEvent, tournamentId: string) => {
    e.preventDefault();
    const cleanTeam = teamName.trim() || 'Squad Alpha';
    setTournaments((prev) =>
      prev.map((t) =>
        t.id === tournamentId && t.filled < t.maxSlots
          ? { ...t, filled: t.filled + 1 }
          : t,
      ),
    );
    setRegisteredIds((prev) => ({ ...prev, [tournamentId]: cleanTeam }));
    setRegisteringId(null);
    setTeamName('');
    setCaptainUid('');
  };

  return (
    <div className="min-h-full bg-[#090B11] text-[#F1F5F9]">
      {/* Filter toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D1018]/95 px-5 py-3 backdrop-blur-sm">
        <div className="font-display text-sm font-semibold tracking-tight text-white">
          ApexArena Esports
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-white/5 p-1">
          {(['All', 'Free Fire', 'BGMI'] as GameFilter[]).map((game) => (
            <button
              key={game}
              type="button"
              onClick={() => setFilter(game)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === game
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {game}
            </button>
          ))}
        </div>
      </div>

      <div className={`mx-auto ${isMobileView ? 'p-4 space-y-5' : 'p-6 md:p-8 space-y-6'}`}>
        {/* Banner */}
        <div className="relative h-40 overflow-hidden rounded-xl border border-white/10">
          <img
            src="/src/assets/images/demo_gaming_esports_1798297410039.jpg"
            alt="Esports gaming setup"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B11]/95 via-[#090B11]/70 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-5">
            <p className="text-xs font-medium text-purple-300">Daily Custom Rooms</p>
            <h4 className="mt-1 font-display text-2xl font-semibold tracking-tight text-white">
              Join Live Free Fire & BGMI Matches
            </h4>
            <p className="mt-1 text-xs text-slate-300">
              Instant slot confirmation · Room ID sent 15 minutes before start
            </p>
          </div>
        </div>

        {/* Tournament list */}
        <div className={`grid gap-4 ${isMobileView ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
          {visibleTournaments.map((item) => {
            const pct = Math.min(100, Math.round((item.filled / item.maxSlots) * 100));
            const registeredTeam = registeredIds[item.id];
            const isRegistering = registeringId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0D1018] p-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-400">
                        {item.game} · {item.mode}
                      </p>
                      <h5 className="mt-0.5 font-display text-base font-semibold text-white">
                        {item.title}
                      </h5>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 font-mono text-sm font-semibold tabular-nums text-blue-300">
                        <Trophy className="h-3.5 w-3.5 text-purple-400" />
                        {item.prizePool}
                      </div>
                      <div className="text-xs text-slate-400">{item.entryFee}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-blue-400" />
                      {item.schedule}
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Users className="h-3.5 w-3.5 text-purple-400" />
                      {item.filled}/{item.maxSlots} slots
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4">
                  {registeredTeam ? (
                    <div className="flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs text-blue-200">
                      <Check className="h-4 w-4 shrink-0 text-blue-400" />
                      <span>Slot booked for {registeredTeam} (demo)</span>
                    </div>
                  ) : isRegistering ? (
                    <form
                      onSubmit={(e) => handleConfirmSlot(e, item.id)}
                      className="space-y-2 rounded-lg border border-white/10 bg-[#121722] p-3"
                    >
                      <input
                        type="text"
                        required
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="Squad / Player Name"
                        className="w-full rounded-md border border-white/15 bg-[#090B11] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={captainUid}
                        onChange={(e) => setCaptainUid(e.target.value)}
                        placeholder="In-Game UID"
                        className="w-full rounded-md border border-white/15 bg-[#090B11] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="btn-neon flex-1 rounded-md px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Confirm Slot
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegisteringId(null)}
                          className="rounded-md border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRegisteringId(item.id)}
                      className="w-full rounded-lg border border-purple-500/40 bg-purple-500/15 py-2 text-xs font-semibold text-purple-200 transition-colors hover:bg-purple-500/25"
                    >
                      Register Slot
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
