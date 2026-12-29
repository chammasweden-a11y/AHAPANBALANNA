import { Plus, Trash2, X, Play, Users } from 'lucide-react';
import { AVATAR_OPTIONS, CartoonAvatar, type AvatarId } from './CartoonAvatars';
import type { Player } from '../data/gameData';
import { sound } from '../utils/sound';

interface PlayerDrawerModalProps {
  isOpen: boolean;
  players: Player[];
  minPlayers?: number;
  canStart?: boolean;
  errorMessage?: string;
  onClose: () => void;
  onAddPlayer: () => void;
  onRemovePlayer: (id: string) => void;
  onUpdateName: (id: string, name: string) => void;
  onUpdateAvatar: (id: string, avatarId: AvatarId) => void;
  onStartGame: () => void;
}

export function PlayerDrawerModal({
  isOpen,
  players,
  minPlayers = 0,
  canStart = true,
  errorMessage,
  onClose,
  onAddPlayer,
  onRemovePlayer,
  onUpdateName,
  onUpdateAvatar,
  onStartGame,
}: PlayerDrawerModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3B261D]/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-drawer-heading"
    >
      {/* Click outside to close */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Right Side Slide-over Drawer */}
      <aside className="w-full max-w-lg bg-[#FFF9EE] h-full border-l-[4px] border-[#3B261D] shadow-2xl p-5 sm:p-6 flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b-2 border-[#3B261D]/15 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#3E8E8C] text-[#FFF9EE] border-2 border-[#3B261D] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="player-drawer-heading"
                className="text-xl font-extrabold text-[#3B261D] font-sinhala"
              >
                ක්‍රීඩකයන් ({players.length}/8)
              </h2>
              <p className="text-xs font-medium text-[#3B261D]/70 font-sinhala">
                නම් ලියා කාටූන් චරිතය තෝරන්න
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAddPlayer}
              disabled={players.length >= 8}
              className="retro-btn bg-[#3E8E8C] hover:bg-[#347b79] text-[#FFF9EE] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="font-sinhala">එක් කරන්න</span>
            </button>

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
        </div>

        {errorMessage && (
          <p className="mt-3 text-sm font-bold text-[#C85A32] font-sinhala shrink-0">
            {errorMessage}
          </p>
        )}

        {/* Scrollable Player List inside Drawer */}
        <div className="mt-4 flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
          {players.length === 0 ? (
            <div className="bg-[#FBF3E4] border-2 border-dashed border-[#3B261D]/45 rounded-2xl p-6 text-center">
              <p className="text-sm font-bold text-[#3B261D]/75 font-sinhala">
                තවම ක්‍රීඩකයන් නැත — ඉහත &ldquo;එක් කරන්න&rdquo; ඔබන්න.
              </p>
            </div>
          ) : (
            players.map((player, index) => (
            <div
              key={player.id}
              className="bg-[#FBF3E4] border-2 border-[#3B261D] rounded-2xl p-3.5 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2.5">
                <CartoonAvatar avatarId={player.avatarId} size={46} className="shrink-0" />

                <div className="flex-1 min-w-0">
                  <label
                    htmlFor={`drawer-player-name-${player.id}`}
                    className="block text-[11px] font-bold text-[#3B261D]/70 font-sinhala mb-0.5"
                  >
                    ක්‍රීඩක {index + 1}
                  </label>
                  <input
                    id={`drawer-player-name-${player.id}`}
                    type="text"
                    value={player.name}
                    maxLength={20}
                    onChange={(e) => onUpdateName(player.id, e.target.value)}
                    placeholder={`ක්‍රීඩක ${index + 1}`}
                    className="w-full bg-[#FFF9EE] border-2 border-[#3B261D] rounded-xl px-3 py-1.5 font-bold text-sm text-[#3B261D] focus:outline-none focus:ring-2 focus:ring-[#C85A32]"
                  />
                </div>

                {players.length > minPlayers && (
                  <button
                    type="button"
                    onClick={() => onRemovePlayer(player.id)}
                    aria-label={`${player.name} ඉවත් කරන්න`}
                    className="retro-btn bg-[#FFF9EE] hover:bg-[#C85A32]/15 text-[#C85A32] w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {AVATAR_OPTIONS.map((av) => {
                  const selected = player.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => onUpdateAvatar(player.id, av.id)}
                      title={av.label}
                      aria-label={av.label}
                      className={`p-1 rounded-xl border-2 transition-transform cursor-pointer flex items-center justify-center ${
                        selected
                          ? 'bg-[#E6B33D] border-[#3B261D] scale-105 shadow-[0_2px_0_#3B261D]'
                          : 'bg-[#FFF9EE] border-[#3B261D]/25 hover:border-[#3B261D]'
                      }`}
                    >
                      <CartoonAvatar avatarId={av.id} size={38} className="w-8 h-8 sm:w-[38px] sm:h-[38px]" />
                    </button>
                  );
                })}
              </div>
            </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 mt-3 border-t-2 border-[#3B261D]/15 shrink-0 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="retro-btn bg-[#FFF9EE] hover:bg-[#E6B33D]/25 text-[#3B261D] px-5 py-3 rounded-2xl font-bold text-sm font-sinhala cursor-pointer"
          >
            හරි
          </button>

          {canStart ? (
            <button
              type="button"
              onClick={() => {
                if (players.length >= 2) {
                  onClose();
                }
                onStartGame();
              }}
              className="retro-btn flex-1 bg-[#C85A32] hover:bg-[#b54e29] text-[#FFF9EE] px-5 py-3 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span className="font-display">Start Game</span>
              <span aria-hidden="true">·</span>
              <span className="font-sinhala">අරඹන්න</span>
            </button>
          ) : (
            <p className="flex-1 text-right text-xs font-bold text-[#C85A32] font-sinhala">
              පාලක විසින් තරගය අරඹනු ඇත
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
