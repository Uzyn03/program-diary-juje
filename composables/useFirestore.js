import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  limit,
  deleteDoc,
  doc,
  updateDoc,
  where,
  getDocs,
  startAfter,
} from "firebase/firestore";

export const useFirestore = () => {
  const { $db, $auth } = useNuxtApp();

  // Save mood analysis result to Firestore
  const saveMoodAnalysis = async (data) => {
    try {
      // Validate required fields
      if (!data.text || !data.mood || data.confidence === undefined) {
        throw new Error(
          "Data tidak lengkap - text, mood, dan confidence diperlukan"
        );
      }

      // Get current user
      const currentUser = $auth.currentUser;
      if (!currentUser) {
        throw new Error("User belum login");
      }

      // Prepare data for Firestore
      const firestoreData = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        text: data.text.trim(),
        mood: data.mood,
        confidence: Number(data.confidence),
        probabilities: data.probabilities || {},
        tokens: data.tokens || [],
        suggestions: data.suggestions || null,
        timestamp: serverTimestamp(),
        // Additional metadata
        textLength: data.text.trim().length,
        tokenCount: (data.tokens || []).length,
        // Version tracking untuk future compatibility
        version: "1.0",
      };

      const docRef = await addDoc(
        collection($db, "mood_history"),
        firestoreData
      );

      return {
        success: true,
        id: docRef.id,
        message: "Analisis mood berhasil disimpan ke history",
      };
    } catch (error) {
      console.error("Error saving mood analysis:", error);
      return {
        success: false,
        error: error.message,
        message: "Gagal menyimpan analisis mood",
      };
    }
  };

  // Get mood history from Firestore with real-time updates
  const getMoodHistory = () => {
    return new Promise((resolve, reject) => {
      // Get current user
      const currentUser = $auth.currentUser;
      if (!currentUser) {
        reject({
          error: "User belum login",
          message: "Silakan login terlebih dahulu",
        });
        return;
      }

      const q = query(
        collection($db, "mood_history"),
        where("userId", "==", currentUser.uid),
        orderBy("timestamp", "desc"),
        limit(50)
      );

      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          const history = [];
          querySnapshot.forEach((doc) => {
            const data = doc.data();

            // Convert Firestore timestamp to JavaScript Date
            const timestamp = data.timestamp?.toDate() || new Date();

            history.push({
              id: doc.id,
              ...data,
              timestamp,
              // Format tanggal untuk display
              formattedDate: timestamp.toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              }),
              formattedTime: timestamp.toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            });
          });

          resolve({
            data: history,
            unsubscribe,
            count: history.length,
          });
        },
        (error) => {
          console.error("Error getting mood history:", error);
          reject({
            error: error.message,
            message: "Gagal mengambil data history mood",
          });
        }
      );
    });
  };

  // Get mood history with pagination (for large datasets)
  const getMoodHistoryPaginated = async (lastDoc = null, pageSize = 10) => {
    try {
      let q = query(
        collection($db, "mood_history"),
        orderBy("timestamp", "desc"),
        limit(pageSize)
      );

      // Add pagination if lastDoc is provided
      if (lastDoc) {
        q = query(
          collection($db, "mood_history"),
          orderBy("timestamp", "desc"),
          startAfter(lastDoc),
          limit(pageSize)
        );
      }

      const querySnapshot = await getDocs(q);
      const history = [];
      let lastVisible = null;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const timestamp = data.timestamp?.toDate() || new Date();

        history.push({
          id: doc.id,
          ...data,
          timestamp,
          formattedDate: timestamp.toLocaleDateString("id-ID", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
          formattedTime: timestamp.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });

        lastVisible = doc;
      });

      return {
        success: true,
        data: history,
        lastDoc: lastVisible,
        hasMore: history.length === pageSize,
      };
    } catch (error) {
      console.error("Error getting paginated mood history:", error);
      return {
        success: false,
        error: error.message,
        data: [],
      };
    }
  };

  // Delete mood analysis from history
  const deleteMoodAnalysis = async (id) => {
    try {
      await deleteDoc(doc($db, "mood_history", id));
      return {
        success: true,
        message: "Entry berhasil dihapus dari history",
      };
    } catch (error) {
      console.error("Error deleting mood analysis:", error);
      return {
        success: false,
        error: error.message,
        message: "Gagal menghapus entry dari history",
      };
    }
  };

  // Update mood analysis (for adding notes, etc.)
  const updateMoodAnalysis = async (id, updates) => {
    try {
      const docRef = doc($db, "mood_history", id);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });

      return {
        success: true,
        message: "Entry berhasil diperbarui",
      };
    } catch (error) {
      console.error("Error updating mood analysis:", error);
      return {
        success: false,
        error: error.message,
        message: "Gagal memperbarui entry",
      };
    }
  };

  // Get mood statistics (for dashboard/analytics)
  const getMoodStatistics = async (days = 30) => {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const q = query(
        collection($db, "mood_history"),
        orderBy("timestamp", "desc"),
        where("timestamp", ">=", startDate)
      );

      const querySnapshot = await getDocs(q);
      const moods = { bahagia: 0, sedih: 0, marah: 0 };
      const confidenceSum = { bahagia: 0, sedih: 0, marah: 0 };
      let totalEntries = 0;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const mood = data.mood;

        if (moods.hasOwnProperty(mood)) {
          moods[mood]++;
          confidenceSum[mood] += data.confidence || 0;
          totalEntries++;
        }
      });

      // Calculate average confidence per mood
      const averageConfidence = {};
      Object.keys(moods).forEach((mood) => {
        averageConfidence[mood] =
          moods[mood] > 0 ? Math.round(confidenceSum[mood] / moods[mood]) : 0;
      });

      return {
        success: true,
        data: {
          moodCounts: moods,
          averageConfidence,
          totalEntries,
          period: days,
          percentages: {
            bahagia:
              totalEntries > 0
                ? Math.round((moods.bahagia / totalEntries) * 100)
                : 0,
            sedih:
              totalEntries > 0
                ? Math.round((moods.sedih / totalEntries) * 100)
                : 0,
            marah:
              totalEntries > 0
                ? Math.round((moods.marah / totalEntries) * 100)
                : 0,
          },
        },
      };
    } catch (error) {
      console.error("Error getting mood statistics:", error);
      return {
        success: false,
        error: error.message,
        data: null,
      };
    }
  };

  return {
    saveMoodAnalysis,
    getMoodHistory,
    getMoodHistoryPaginated,
    deleteMoodAnalysis,
    updateMoodAnalysis,
    getMoodStatistics,
  };
};
