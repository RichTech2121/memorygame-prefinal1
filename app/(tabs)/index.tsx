import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// ─── Types ───────────────────────────────────────────────────────────────────
interface Card {
  id: number;
  value: number;
  isFlipped: boolean;
  isMatched: boolean;
  revealCount: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const COLORS: Record<number, string> = {
  1: '#e74c3c',
  2: '#3498db',
  3: '#2ecc71',
  4: '#9b59b6',
  5: '#f39c12',
  6: '#1abc9c',
  7: '#e67e22',
  8: '#e91e63',
};

const generateCards = (): Card[] => {
  const values = [1, 2, 3, 4, 5, 6, 7, 8];
  const pairs = [...values, ...values];
  return pairs
    .sort(() => Math.random() - 0.5)
    .map((value, index) => ({
      id: index,
      value,
      isFlipped: false,
      isMatched: false,
      revealCount: 0,
    }));
};

// ─── Card Component ───────────────────────────────────────────────────────────
const CardTile = ({
  card,
  onPress,
}: {
  card: Card;
  onPress: (card: Card) => void;
}) => {
  const revealed = card.isFlipped || card.isMatched;
  return (
    <TouchableOpacity
      style={[styles.card, card.isMatched && styles.cardMatched]}
      onPress={() => onPress(card)}
      disabled={card.isFlipped || card.isMatched}
      activeOpacity={0.7}
    >
      {revealed ? (
        <Text style={[styles.cardValue, { color: COLORS[card.value] }]}>
          {card.value}
        </Text>
      ) : (
        <Text style={styles.cardBack}>?</Text>
      )}
    </TouchableOpacity>
  );
};

// ─── Main Game ────────────────────────────────────────────────────────────────
export default function MemoryGame() {
  const [cards, setCards] = useState<Card[]>(generateCards);
  const [selected, setSelected] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const restartGame = useCallback(() => {
    setCards(generateCards());
    setSelected([]);
    setScore(0);
    setMoves(0);
    setIsLocked(false);
    setGameWon(false);
  }, []);

  const handleCardPress = useCallback(
    (card: Card) => {
      if (isLocked || card.isMatched || card.isFlipped) return;

      // Flip the pressed card and increment its revealCount
      const newCards = cards.map((c) =>
        c.id === card.id
          ? { ...c, isFlipped: true, revealCount: c.revealCount + 1 }
          : c
      );
      setCards(newCards);

      const newSelected = [...selected, card.id];
      setSelected(newSelected);

      if (newSelected.length === 2) {
        setMoves((m) => m + 1);
        setIsLocked(true);

        const [aId, bId] = newSelected;
        const a = newCards.find((c) => c.id === aId)!;
        const b = newCards.find((c) => c.id === bId)!;

        if (a.value === b.value) {
          // ✅ Match!
          const updated = newCards.map((c) =>
            c.id === aId || c.id === bId ? { ...c, isMatched: true } : c
          );
          setScore((s) => s + 20);
          setCards(updated);
          setSelected([]);
          setIsLocked(false);
          if (updated.every((c) => c.isMatched)) setGameWon(true);
        } else {
          // ❌ No match — flip back after delay
          setTimeout(() => {
            const updated = newCards.map((c) =>
              c.id === aId || c.id === bId ? { ...c, isFlipped: false } : c
            );
            // Deduct -1 if either card was already revealed before (revealCount > 1)
            if (a.revealCount > 1 || b.revealCount > 1) {
              setScore((s) => s - 1);
            }
            setCards(updated);
            setSelected([]);
            setIsLocked(false);
          }, 1000);
        }
      }
    },
    [cards, selected, isLocked]
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <Text style={styles.title}>Memory Card Game</Text>

      {/* Score & Moves */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={styles.statLabel}>Score</Text>
          <Text style={styles.statValue}>{score}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statIcon}>🔄</Text>
          <Text style={styles.statLabel}>Moves</Text>
          <Text style={styles.statValue}>{moves}</Text>
        </View>
      </View>

      {/* 4×4 Grid */}
      <View style={styles.grid}>
        {cards.map((card) => (
          <CardTile key={card.id} card={card} onPress={handleCardPress} />
        ))}
      </View>

      {/* Win Banner */}
      {gameWon && (
        <View style={styles.winBanner}>
          <Text style={styles.winEmoji}>🎉</Text>
          <Text style={styles.winTitle}>Congratulations!</Text>
          <Text style={styles.winSub}>You matched all the cards!</Text>
          <TouchableOpacity style={styles.restartBtn} onPress={restartGame}>
            <Text style={styles.restartText}>🔄  Restart Game</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
    alignItems: 'center',
    paddingTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 24,
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statIcon: { fontSize: 18 },
  statLabel: { fontSize: 11, color: '#888', marginTop: 2 },
  statValue: { fontSize: 22, fontWeight: '700', color: '#2c3e50' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 320,
    justifyContent: 'center',
    gap: 8,
  },
  card: {
    width: 70,
    height: 70,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cardMatched: {
    backgroundColor: '#eafaf1',
    borderWidth: 2,
    borderColor: '#2ecc71',
  },
  cardValue: {
    fontSize: 30,
    fontWeight: '800',
  },
  cardBack: {
    fontSize: 28,
    color: '#bdc3c7',
    fontWeight: '700',
  },
  winBanner: {
    marginTop: 28,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    width: 300,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  winEmoji: { fontSize: 40, marginBottom: 8 },
  winTitle: { fontSize: 22, fontWeight: '700', color: '#2c3e50' },
  winSub: { fontSize: 14, color: '#7f8c8d', marginTop: 4, marginBottom: 20 },
  restartBtn: {
    backgroundColor: '#3498db',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 40,
  },
  restartText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});