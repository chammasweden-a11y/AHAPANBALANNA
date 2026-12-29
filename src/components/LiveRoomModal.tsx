import { useEffect, useState } from 'react';
import {
  Radio,
  Copy,
  Check,
  Tv,
  UserPlus,
  Crown,
  X,
  LogOut,
  Users,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { AVATAR_OPTIONS, CartoonAvatar, type AvatarId } from './CartoonAvatars';
import type { Player } from '../data/gameData';
import type { ClientRole } from '../lib/roomSync';
import { RoomQrCode } from './RoomQrCode';
import { sound } from '../utils/sound';

interface LiveRoomModalProps {
  isOpen: boolean;
  tvMode?: boolean;
  role: ClientRole;
  roomCode: string | null;
  players: Player[];
  minPlayers?: number;
  myPlayerId: string | null;
  allowPlayerDeviceActions: boolean;
  initialJoinCode?: string;
  initialTab?: 'host' | 'player' | 'tv';
  isBusy?: boolean;
  errorMessage?: string;
  onClose: () => void;
  onHostRoom: () => Promise<void>;
  onJoinAsPlayer: (code: string, name: string, avatarId: AvatarId) => Promise<void>;
  onJoinAsTv: (code: string) => Promise<void>;
  onToggleAllowPlayerActions: () => void;
  onRemovePlayer?: (id: string) => void;
  onLeaveRoom: () => void;
}

export function LiveRoomModal({
  isOpen,
  tvMode = false,
  role,
  roomCode,
  players,
  minPlayers = 0,
  myPlayerId,
  allowPlayerDeviceActions,
  initialJoinCode = '',
  initialTab = 'host',
  isBusy = false,
  errorMessage = '',
  onClose,
  onHostRoom,
  onJoinAsPlayer,
  onJoinAsTv,
  onToggleAllowPlayerActions,
  onRemovePlayer,
  onLeaveRoom,
}: LiveRoomModalProps) {
  const [tab, setTab] = useState<'host' | 'player' | 'tv'>(initialTab);
  const [joinCode, setJoinCode] = useState(initialJoinCode);
  const [playerName, setPlayerName] = useState('');
  const [avatarId, setAvatarId] = useState<AvatarId>(AVATAR_OPTIONS[0].id);
  const [copiedTarget, setCopiedTarget] = useState<'code' | 'player' | 'tv' | null>(null);
  const [localError, setLocalError] = useState('');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      if (initialJoinCode) setJoinCode(initialJoinCode);
      setLocalError('');
      setConfirmRemoveId(null);
    }
  }, [isOpen, initialJoinCode, initialTab]);

  if (!isOpen) return null;

  const isConnected = role !== 'local' && Boolean(roomCode);
  const myPlayer = players.find((p) => p.id === myPlayerId);

  const handleCopy = async (target: 'code' | 'player' | 'tv') => {
    if (!roomCode) return;
    sound.playClick();
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const value =
      target === 'code'
        ? roomCode
        : target === 'player'
        ? `${baseUrl}?room=${roomCode}&role=player`
        : `${baseUrl}?room=${roomCode}&role=tv`;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      setCopiedTarget(null);
    }
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      setLocalError('කරුණාකර නිවැරදි කාමර අංකය (Room Code) ඇතුළත් කරන්න.');
      return;
    }
    if (!playerName.trim()) {
      setLocalError('කරුණාකර ඔබේ නම ඇතුළත් කරන්න.');
      return;
    }
    setLocalError('');
    await onJoinAsPlayer(code, playerName.trim(), avatarId);
  };

  const handleTvSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      setLocalError('කරුණාකර නිවැරදි කාමර අංකය (Room Code) ඇතුළත් කරන්න.');
      return;
    }
    setLocalError('');
    await onJoinAsTv(code);
  };

  const displayError = localError || errorMessage;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B261D]/70 backdrop-blur-[2px] ${
        tvMode ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-room-heading"
    >
      <div
        className={`retro-card w-full max-w-xl rounded-3xl p-4 sm:p-6 my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3.5 border-b-2 border-[#3B261D]/15">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#3E8E8C] border-2 border-[#3B261D] flex items-center justify-center text-[#FFF9EE] shrink-0">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#C85A32] font-sinhala">
                Firebase Live Sync · බහු-උපාංග සම්බන්ධතාව
              </p>
              <h2
                id="live-room-heading"
                className="text-xl sm:text-2xl font-extrabold text-[#3B261D] font-sinhala"
              >
                {isConnected ? `සජීවී කාමරය · ${roomCode}` : 'සජීවී ක්‍රීඩා කාමරය'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            aria-label="වසන්න"
            className="retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#3B261D] w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Connected View */}
        {isConnected && roomCode ? (
          <div className="mt-4 space-y-4">
            <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <RoomQrCode roomCode={roomCode} size={tvMode ? 152 : 108} />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#3B261D]/70 font-sinhala">
                    කාමර අංකය (Room Code)
                  </p>
                  <p className="font-display text-3xl sm:text-4xl font-bold tracking-widest text-[#C85A32]">
                    {roomCode}
                  </p>
                  <p className="text-xs font-bold text-[#3E8E8C] font-sinhala mt-0.5">
                    {role === 'moderator'
                      ? 'ඔබගේ භූමිකාව: පාලක (Moderator)'
                      : role === 'tv'
                      ? 'ඔබගේ භූමිකාව: TV තිරය (Spectator)'
                      : `ඔබගේ භූමිකාව: ක්‍රීඩක (${myPlayer?.name ?? ''})`}
                  </p>
                  <p className="text-[11px] font-semibold text-[#3B261D]/70 font-sinhala mt-1">
                    දුරකථන කැමරාවෙන් QR කේතය Scan කර ක්‍රීඩකයන්ට එක්විය හැක
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy('code')}
                className="retro-btn bg-[#E6B33D] hover:bg-[#d9a62e] text-[#3B261D] px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              >
                {copiedTarget === 'code' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span className="font-sinhala">
                  {copiedTarget === 'code' ? 'පිටපත් විය!' : 'කේතය පිටපත් කරන්න'}
                </span>
              </button>
            </div>

            {/* Share links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy('player')}
                className="retro-btn bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedTarget === 'player' ? <Check className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                <span className="font-sinhala">
                  {copiedTarget === 'player' ? 'Player Link පිටපත් විය!' : 'ක්‍රීඩක Link පිටපත් කරන්න'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy('tv')}
                className="retro-btn bg-[#FFF9EE] hover:bg-[#E6B33D]/25 text-[#3B261D] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedTarget === 'tv' ? <Check className="w-4 h-4 text-[#6B8E4E]" /> : <Tv className="w-4 h-4 text-[#C85A32]" />}
                <span className="font-sinhala">
                  {copiedTarget === 'tv' ? 'TV Link පිටපත් විය!' : 'TV Link පිටපත් කරන්න'}
                </span>
              </button>
            </div>

            {/* Moderator control option */}
            {role === 'moderator' && (
              <div className="bg-[#FFF9EE] border-2 border-[#3B261D] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#3B261D] font-sinhala">
                    ක්‍රීඩකයන්ට තම දුරකථනයෙන් ක්‍රීඩා කිරීමට ඉඩ දෙන්න
                  </p>
                  <p className="text-xs text-[#3B261D]/70 font-sinhala">
                    සක්‍රීය විට තම වාරයේදී රෝදය කරකැවීමට සහ පිළිතුරු තේරීමට හැකිය
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onToggleAllowPlayerActions();
                  }}
                  className={`retro-btn px-3.5 py-1.5 rounded-xl font-display font-bold text-xs shrink-0 cursor-pointer ${
                    allowPlayerDeviceActions
                      ? 'bg-[#6B8E4E] text-[#FFF9EE]'
                      : 'bg-[#FBF3E4] text-[#3B261D]'
                  }`}
                >
                  {allowPlayerDeviceActions ? 'ON' : 'OFF'}
                </button>
              </div>
            )}

            {/* Connected players summary */}
            <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3.5">
              <div className="flex items-center gap-2 mb-2.5">
                <Users className="w-4 h-4 text-[#3E8E8C]" />
                <span className="text-sm font-extrabold text-[#3B261D] font-sinhala">
                  සම්බන්ධ වී සිටින ක්‍රීඩකයන් ({players.length}/8)
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {players.length === 0 ? (
                  <p className="text-xs font-bold text-[#3B261D]/70 font-sinhala">
                    තවම ක්‍රීඩකයන් නැත.
                  </p>
                ) : (
                  players.map((p) => {
                  const canRemove =
                    (role === 'moderator' || role === 'tv') &&
                    Boolean(onRemovePlayer) &&
                    players.length > minPlayers;
                  const confirming = canRemove && confirmRemoveId === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`rounded-xl border-2 border-[#3B261D] px-2.5 py-1 flex items-center gap-1.5 ${
                        p.id === myPlayerId ? 'bg-[#E6B33D]/40' : 'bg-[#FFF9EE]'
                      }`}
                    >
                      <CartoonAvatar avatarId={p.avatarId} size={24} />
                      <span className="text-xs font-bold text-[#3B261D] truncate max-w-[110px]">
                        {p.name}
                      </span>
                      {canRemove && (
                        confirming ? (
                          <div className="flex items-center gap-1 ml-1">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmRemoveId(null);
                                onRemovePlayer?.(p.id);
                              }}
                              aria-label={`${p.name} ඉවත් කිරීම තහවුරු කරන්න`}
                              className="bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] rounded-md px-1.5 py-0.5 text-[10px] font-extrabold font-sinhala cursor-pointer"
                            >
                              ඉවත්
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                setConfirmRemoveId(null);
                              }}
                              aria-label="අවලංගු කරන්න"
                              className="bg-[#FBF3E4] hover:bg-[#E6B33D]/40 text-[#3B261D] rounded-md p-0.5 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setConfirmRemoveId(p.id);
                            }}
                            aria-label={`${p.name} ඉවත් කරන්න`}
                            title={`${p.name} ඉවත් කරන්න`}
                            className="ml-0.5 text-[#C85A32]/75 hover:text-[#C85A32] p-0.5 rounded-md hover:bg-[#C85A32]/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )
                      )}
                    </div>
                  );
                })
                )}
              </div>
            </div>

            {displayError && (
              <p className="text-sm font-bold text-[#C85A32] font-sinhala">{displayError}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onLeaveRoom();
                }}
                className="retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#C85A32] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-sinhala">කාමරයෙන් ඉවත් වන්න</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="retro-btn bg-[#3B261D] hover:bg-[#4e3429] text-[#FFF9EE] px-6 py-2.5 rounded-xl font-bold text-sm font-sinhala cursor-pointer"
              >
                හරි
              </button>
            </div>
          </div>
        ) : (
          /* Not yet connected: Choose Host / Join Player / Join TV */
          <div className="mt-4 space-y-4">
            {/* Role Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setTab('host');
                  setLocalError('');
                }}
                className={`retro-btn px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'host'
                    ? 'bg-[#C85A32] text-[#FFF9EE]'
                    : 'bg-[#FBF3E4] text-[#3B261D] hover:bg-[#E6B33D]/25'
                }`}
              >
                <Crown className="w-4 h-4 shrink-0" />
                <span className="font-sinhala">කාමරයක් හදන්න</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setTab('player');
                  setLocalError('');
                }}
                className={`retro-btn px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'player'
                    ? 'bg-[#3E8E8C] text-[#FFF9EE]'
                    : 'bg-[#FBF3E4] text-[#3B261D] hover:bg-[#E6B33D]/25'
                }`}
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span className="font-sinhala">ක්‍රීඩකයෙක් වන්න</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setTab('tv');
                  setLocalError('');
                }}
                className={`retro-btn px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'tv'
                    ? 'bg-[#3B261D] text-[#FFF9EE]'
                    : 'bg-[#FBF3E4] text-[#3B261D] hover:bg-[#E6B33D]/25'
                }`}
              >
                <Tv className="w-4 h-4 shrink-0" />
                <span className="font-sinhala">TV තිරය</span>
              </button>
            </div>

            {displayError && (
              <p className="text-sm font-bold text-[#C85A32] bg-[#C85A32]/10 border-2 border-[#C85A32]/40 rounded-xl px-3.5 py-2 font-sinhala">
                {displayError}
              </p>
            )}

            {tab === 'host' && (
              <div className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4 sm:p-5 space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold text-[#3B261D] font-sinhala">
                    පාලක (Moderator) ලෙස සජීවී කාමරයක් අරඹන්න
                  </h3>
                  <p className="text-sm text-[#3B261D]/80 font-sinhala mt-1 leading-relaxed">
                    ඔබට කෙටි කාමර අංකයක් (Room Code) ලැබේ. මිතුරන්ට තම දුරකථනවලින් හෝ TV තිරයෙන් සජීවීව එක්වී ක්‍රීඩා කළ හැකිය.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={onHostRoom}
                  className="retro-btn w-full bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] py-3.5 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Crown className="w-5 h-5" />
                  <span className="font-sinhala">
                    {isBusy ? 'සාදමින් පවතී...' : 'සජීවී කාමරය සාදන්න'}
                  </span>
                </button>
              </div>
            )}

            {tab === 'player' && (
              <form
                onSubmit={handlePlayerSubmit}
                className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4 sm:p-5 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="join-room-code"
                      className="block text-xs font-bold text-[#3B261D] font-sinhala mb-1"
                    >
                      කාමර අංකය (Room Code)
                    </label>
                    <input
                      id="join-room-code"
                      type="text"
                      value={joinCode}
                      maxLength={6}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="උදා: AB34"
                      className="w-full bg-[#FFF9EE] border-2 border-[#3B261D] rounded-xl px-3 py-2 font-display font-bold text-lg tracking-widest uppercase text-[#3B261D] focus:outline-none focus:ring-2 focus:ring-[#3E8E8C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="join-player-name"
                      className="block text-xs font-bold text-[#3B261D] font-sinhala mb-1"
                    >
                      ඔබේ නම
                    </label>
                    <input
                      id="join-player-name"
                      type="text"
                      value={playerName}
                      maxLength={20}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="නම ලියන්න"
                      className="w-full bg-[#FFF9EE] border-2 border-[#3B261D] rounded-xl px-3 py-2 font-bold text-base text-[#3B261D] focus:outline-none focus:ring-2 focus:ring-[#3E8E8C]"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#3B261D] font-sinhala mb-2">
                    කාටූන් චරිතය තෝරන්න:
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {AVATAR_OPTIONS.map((av) => {
                      const selected = avatarId === av.id;
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setAvatarId(av.id);
                          }}
                          aria-label={av.label}
                          className={`p-1 rounded-xl border-2 transition-transform cursor-pointer flex items-center justify-center ${
                            selected
                              ? 'bg-[#E6B33D] border-[#3B261D] scale-105 shadow-[0_2px_0_#3B261D]'
                              : 'bg-[#FFF9EE] border-[#3B261D]/25 hover:border-[#3B261D]'
                          }`}
                        >
                          <CartoonAvatar avatarId={av.id} size={40} className="w-8 h-8 sm:w-10 sm:h-10" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="retro-btn w-full bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] py-3 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-5 h-5" />
                  <span className="font-sinhala">
                    {isBusy ? 'සම්බන්ධ වෙමින්...' : 'කාමරයට එක්වන්න'}
                  </span>
                </button>
              </form>
            )}

            {tab === 'tv' && (
              <form
                onSubmit={handleTvSubmit}
                className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-4 sm:p-5 space-y-4"
              >
                <div>
                  <h3 className="text-lg font-extrabold text-[#3B261D] font-sinhala">
                    TV තිරයක් ලෙස සජීවීව සම්බන්ධ වන්න
                  </h3>
                  <p className="text-sm text-[#3B261D]/80 font-sinhala mt-1">
                    රෝදය කැරකෙන ආකාරය, ප්‍රශ්න සහ ලකුණු පුවරුව TV තිරයේ සජීවීව දිස්වේ.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="join-tv-code"
                    className="block text-xs font-bold text-[#3B261D] font-sinhala mb-1"
                  >
                    කාමර අංකය (Room Code)
                  </label>
                  <input
                    id="join-tv-code"
                    type="text"
                    value={joinCode}
                    maxLength={6}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="උදා: AB34"
                    className="w-full bg-[#FFF9EE] border-2 border-[#3B261D] rounded-xl px-3 py-2.5 font-display font-bold text-xl tracking-widest uppercase text-[#3B261D] focus:outline-none focus:ring-2 focus:ring-[#3B261D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="retro-btn w-full bg-[#3B261D] hover:bg-[#4e3429] text-[#FFF9EE] py-3 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Tv className="w-5 h-5" />
                  <span className="font-sinhala">
                    {isBusy ? 'සම්බන්ධ වෙමින්...' : 'TV තිරය සම්බන්ධ කරන්න'}
                  </span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
