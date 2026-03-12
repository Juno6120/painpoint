"use client";

import { useEffect, useState, useRef, Suspense } from "react"; // Added Suspense
import { supabase } from "@/lib/supabaseClient";
import Header from "@/components/layout/Header";
import { EliminatedPoint } from "@/components/pains/EliminatedPoint";
import { useRouter, usePathname } from "next/navigation"; // Removed useSearchParams
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronUp,
  Pin,
  Trash2,
  RefreshCcw,
  CheckSquare,
  Square,
  ListChecks,
} from "lucide-react";

import { PainPoint } from "@/types";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { LogoutModal } from "@/components/modals/LogoutModal";
import { SortablePainPoint } from "@/components/pains/SortablePainPoint";
import { FilterBar } from "@/components/pains/FilterBar";
import { EliminateModal } from "@/components/modals/EliminateModal";
import { PainPointFormModal } from "@/components/modals/PainPointFormModal";
import { PermanentDeleteModal } from "@/components/modals/PermanentDeleteModal";
import { RestoreModal } from "@/components/modals/RestoreModal";
import FabMenu from "@/components/layout/FabMenu";
import { AboutModal } from "@/components/modals/AboutModal";
import { BugModal } from "@/components/modals/BugModal";
import { URLParamsHandler } from "@/components/pains/URLParamsHandler"; // Import the new component

export default function PainPointsPage() {
  const [user, setUser] = useState<any>(null);
  const [painPoints, setPainPoints] = useState<PainPoint[]>([]);

  // Sort, Search, Filter States
  const [sortBy, setSortBy] = useState<string>("manual");
  const [filterSeverity, setFilterSeverity] = useState<string | string[]>([]);
  const [filterCategory, setFilterCategory] = useState<string | string[]>([]);
  const [filterDate, setFilterDate] = useState<string | string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [newlyPinnedId, setNewlyPinnedId] = useState<string | null>(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // States for Eliminated Selection
  const [isEliminatedSelectionMode, setIsEliminatedSelectionMode] =
    useState(false);
  const [selectedEliminatedIds, setSelectedEliminatedIds] = useState<string[]>(
    [],
  );

  // Modal States
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showBugModal, setShowBugModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | string[] | null>(
    null,
  );
  const [eliminationNote, setEliminationNote] = useState("");

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState<"create" | "edit">(
    "create",
  );
  const [isPermanentDeleteModalOpen, setIsPermanentDeleteModalOpen] =
    useState(false);
  const [itemToPermanentlyDelete, setItemToPermanentlyDelete] = useState<
    string | string[] | null
  >(null);
  const [editData, setEditData] = useState<any>(null);

  // New Restore Modal States
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [itemToRestore, setItemToRestore] = useState<string | string[] | null>(
    null,
  );
  const [isRestoreSuccess, setIsRestoreSuccess] = useState(false);

  // Refs for managing focus timeouts
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const userId = user?.id;

  // Animation Variants
  const listTransition = {
    type: "spring" as const,
    stiffness: 500,
    damping: 30,
    mass: 1,
  };
  const itemVariants = {
    initial: { opacity: 0, y: 10, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
  };

  /**
   * Cancels any pending scroll or highlight actions
   */
  const cancelFocus = () => {
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    setNewlyPinnedId(null);
  };

  /**
   * Helper to scroll to and highlight a specific entry
   */
  const triggerFocus = (id: string) => {
    cancelFocus(); // Clear any existing timeouts first
    setNewlyPinnedId(id);

    // Timeout allows DOM to update after state change/animation
    scrollTimeoutRef.current = setTimeout(() => {
      const element = document.getElementById(`pain-${id}`);
      if (element) {
        // Calculate position with a 120px offset to account for the sticky header
        const headerOffset = 120;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    }, 300);

    // Remove highlight after 1 second
    highlightTimeoutRef.current = setTimeout(
      () => setNewlyPinnedId(null),
      1000,
    );
  };

  const eliminatedPoints = painPoints
    .filter((p) => p.eliminated)
    .sort((a, b) => {
      const dateA = a.eliminated_at ? new Date(a.eliminated_at).getTime() : 0;
      const dateB = b.eliminated_at ? new Date(b.eliminated_at).getTime() : 0;
      return dateB - dateA;
    });

  const handleRestoreTrigger = (id: string | string[]) => {
    setItemToRestore(id);
    setIsRestoreSuccess(false);
    setIsRestoreModalOpen(true);
  };

  const confirmRestore = async () => {
    if (!itemToRestore) return;
    setIsLoading(true);
    const idsToRestore = Array.isArray(itemToRestore)
      ? itemToRestore
      : [itemToRestore];

    const { error } = await supabase
      .from("pain_points")
      .update({ eliminated: false, elimination_note: null })
      .in("id", idsToRestore);

    if (!error) {
      setPainPoints((prev) =>
        prev.map((item) =>
          idsToRestore.includes(item.id)
            ? { ...item, eliminated: false, elimination_note: undefined }
            : item,
        ),
      );
      setIsRestoreSuccess(true);
      setSelectedEliminatedIds([]);
      setIsEliminatedSelectionMode(false);

      // Scroll to the first restored item
      if (idsToRestore.length > 0) {
        triggerFocus(idsToRestore[0]);
      }
    }
    setIsLoading(false);
  };

  const handlePermanentDeleteTrigger = (id: string | string[]) => {
    setItemToPermanentlyDelete(id);
    setIsPermanentDeleteModalOpen(true);
  };

  const confirmPermanentDelete = async () => {
    if (!itemToPermanentlyDelete) return;
    setIsLoading(true);
    const idsToDelete = Array.isArray(itemToPermanentlyDelete)
      ? itemToPermanentlyDelete
      : [itemToPermanentlyDelete];

    const { error } = await supabase
      .from("pain_points")
      .delete()
      .in("id", idsToDelete);

    if (!error) {
      setPainPoints((prev) =>
        prev.filter((item) => !idsToDelete.includes(item.id)),
      );
      setIsPermanentDeleteModalOpen(false);
      setItemToPermanentlyDelete(null);
      setSelectedEliminatedIds([]);
      setIsEliminatedSelectionMode(false);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null),
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId) fetchPainPoints();
  }, [userId]);

  const fetchPainPoints = async (idToFocus?: string) => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("pain_points")
      .select("*")
      .eq("user_id", userId);
    // Data is sorted locally by displayPoints logic so we don't need a heavy DB sort here

    if (!error) {
      setPainPoints(data as PainPoint[]);
      if (idToFocus) {
        triggerFocus(idToFocus);
      }
    }
    setIsLoading(false);
  };

  const handleOpenCreate = () => {
    setFormModalMode("create");
    setEditData(null);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    const finalCategories =
      data.categories.length > 0 ? data.categories : ["Other"];

    if (formModalMode === "create") {
      const { data: newPoint, error } = await supabase
        .from("pain_points")
        .insert([
          {
            title: data.title,
            severity: data.severity,
            categories: finalCategories,
            user_id: userId,
            eliminated: false,
            // Use current timestamp as a high sort order so it naturally appears at the top
            sort_order: Date.now(),
          },
        ])
        .select();

      if (!error) {
        setIsFormModalOpen(false);
        await fetchPainPoints(newPoint?.[0]?.id);
      }
    } else {
      const { error } = await supabase
        .from("pain_points")
        .update({
          title: data.title,
          severity: data.severity,
          categories: finalCategories,
        })
        .eq("id", data.id);

      if (!error) {
        setIsFormModalOpen(false);
        await fetchPainPoints(data.id);
      }
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const toggleSelection = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  const toggleEliminatedSelection = (id: string) =>
    setSelectedEliminatedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  const toggleAllEliminated = () => {
    if (selectedEliminatedIds.length === eliminatedPoints.length) {
      setSelectedEliminatedIds([]);
    } else {
      setSelectedEliminatedIds(eliminatedPoints.map((p) => p.id));
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsLoading(true);
    const idsToDelete = Array.isArray(itemToDelete)
      ? itemToDelete
      : [itemToDelete];
    const { error } = await supabase
      .from("pain_points")
      .update({
        eliminated: true,
        elimination_note: eliminationNote,
        eliminated_at: new Date().toISOString(),
      })
      .in("id", idsToDelete);

    if (!error) {
      setPainPoints((prev) =>
        prev.map((item) =>
          idsToDelete.includes(item.id)
            ? {
                ...item,
                eliminated: true,
                elimination_note: eliminationNote,
                eliminated_at: new Date().toISOString(),
              }
            : item,
        ),
      );
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
      setEliminationNote("");
      setSelectedIds([]);
      setIsSelectionMode(false);

      // Scroll to the first item moved to Eliminated section
      if (idsToDelete.length > 0) {
        triggerFocus(idsToDelete[0]);
      }
    }
    setIsLoading(false);
  };

  const handleOpenEdit = (point: PainPoint) => {
    setFormModalMode("edit");
    setEditData({
      id: point.id,
      title: point.title,
      severity: point.severity,
      categories: point.categories?.length ? point.categories : ["Other"],
    });
    setIsFormModalOpen(true);
  };

  const activePoints = painPoints.filter((p) => !p.eliminated);

  const severityWeight: Record<string, number> = {
    Critical: 3,
    Medium: 2,
    Low: 1,
  };

  const displayPoints = activePoints
    .filter((p) => {
      if (
        searchQuery &&
        !p.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;

      const activeSeverities = Array.isArray(filterSeverity)
        ? filterSeverity
        : filterSeverity
          ? [filterSeverity]
          : [];
      if (activeSeverities.length > 0 && !activeSeverities.includes("all")) {
        if (!activeSeverities.includes(p.severity)) return false;
      }

      const activeCategories = Array.isArray(filterCategory)
        ? filterCategory
        : filterCategory
          ? [filterCategory]
          : [];
      if (activeCategories.length > 0 && !activeCategories.includes("all")) {
        if (!p.categories?.some((c) => activeCategories.includes(c)))
          return false;
      }

      const activeDates = Array.isArray(filterDate)
        ? filterDate
        : filterDate
          ? [filterDate]
          : [];
      if (activeDates.length > 0 && !activeDates.includes("all")) {
        const createdDate = new Date(p.created_at);
        const now = new Date();
        let matchesDate = false;

        for (const d of activeDates) {
          if (
            d === "Today" &&
            createdDate.toDateString() === now.toDateString()
          ) {
            matchesDate = true;
          }
          if (
            d === "Last 7 Days" &&
            createdDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          ) {
            matchesDate = true;
          }
          if (
            d === "Last 30 Days" &&
            createdDate >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          ) {
            matchesDate = true;
          }
        }
        if (!matchesDate) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "manual") {
        // Fallback to creation timestamp if sort_order isn't set yet
        const orderA = a.sort_order ?? new Date(a.created_at).getTime();
        const orderB = b.sort_order ?? new Date(b.created_at).getTime();
        return orderB - orderA; // Descending (highest value goes to top)
      }
      if (sortBy === "newest") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      if (sortBy === "oldest") {
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      }
      if (sortBy === "most_severe") {
        const weightA = severityWeight[a.severity] || 0;
        const weightB = severityWeight[b.severity] || 0;
        return weightB - weightA;
      }
      if (sortBy === "least_severe") {
        const weightA = severityWeight[a.severity] || 0;
        const weightB = severityWeight[b.severity] || 0;
        return weightA - weightB;
      }
      return 0;
    });

  const toggleAllSelection = () => {
    if (selectedIds.length === displayPoints.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(displayPoints.map((p) => p.id));
    }
  };

  const handleMoveUp = async (index: number) => {
    if (index === 0) return;

    const currentItem = displayPoints[index];
    const itemAbove = displayPoints[index - 1];

    // Get current orders, mapping to timestamps if missing for old items
    let orderCurrent =
      currentItem.sort_order ?? new Date(currentItem.created_at).getTime();
    let orderAbove =
      itemAbove.sort_order ?? new Date(itemAbove.created_at).getTime();

    // Small guard: force a difference if identical timestamps somehow prevented a swap
    if (orderCurrent === orderAbove) orderAbove += 1;

    setSortBy("manual");

    // Optimistically update state so the UI reacts instantly
    setPainPoints((items) =>
      items.map((item) => {
        if (item.id === currentItem.id)
          return { ...item, sort_order: orderAbove };
        if (item.id === itemAbove.id)
          return { ...item, sort_order: orderCurrent };
        return item;
      }),
    );

    triggerFocus(currentItem.id);

    // Persist to Supabase sequentially/in parallel without freezing UI
    await Promise.all([
      supabase
        .from("pain_points")
        .update({ sort_order: orderAbove })
        .eq("id", currentItem.id),
      supabase
        .from("pain_points")
        .update({ sort_order: orderCurrent })
        .eq("id", itemAbove.id),
    ]);
  };

  const hasActiveFilter = (filterVal: string | string[]) => {
    const arr = Array.isArray(filterVal)
      ? filterVal
      : filterVal
        ? [filterVal]
        : [];
    return arr.length > 0 && !arr.includes("all");
  };

  const isFiltered =
    hasActiveFilter(filterSeverity) ||
    hasActiveFilter(filterCategory) ||
    hasActiveFilter(filterDate) ||
    searchQuery !== "";

  const isAnyModalOpen =
    showLogoutModal ||
    showBugModal ||
    showAboutModal ||
    isDeleteModalOpen ||
    isFormModalOpen ||
    isPermanentDeleteModalOpen ||
    isRestoreModalOpen;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 relative">
      <Suspense fallback={null}>
        <URLParamsHandler
          handleOpenCreate={handleOpenCreate}
          triggerFocus={triggerFocus}
        />
      </Suspense>

      {isLoading && <LoadingOverlay />}

      {showLogoutModal && (
        <LogoutModal
          onConfirm={async () => {
            await supabase.auth.signOut();
            router.push("/");
          }}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}

      {isDeleteModalOpen && (
        <EliminateModal
          isLoading={isLoading}
          count={
            itemToDelete
              ? Array.isArray(itemToDelete)
                ? itemToDelete.length
                : 1
              : 0
          }
          eliminationNote={eliminationNote}
          setEliminationNote={setEliminationNote}
          onConfirm={confirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}

      {isPermanentDeleteModalOpen && (
        <PermanentDeleteModal
          isLoading={isLoading}
          count={
            itemToPermanentlyDelete
              ? Array.isArray(itemToPermanentlyDelete)
                ? itemToPermanentlyDelete.length
                : 1
              : 0
          }
          onConfirm={confirmPermanentDelete}
          onCancel={() => {
            setIsPermanentDeleteModalOpen(false);
            setItemToPermanentlyDelete(null);
          }}
        />
      )}

      {isRestoreModalOpen && (
        <RestoreModal
          isLoading={isLoading}
          isSuccess={isRestoreSuccess}
          count={
            itemToRestore
              ? Array.isArray(itemToRestore)
                ? itemToRestore.length
                : 1
              : 0
          }
          onConfirm={confirmRestore}
          onCancel={() => {
            setIsRestoreModalOpen(false);
            setItemToRestore(null);
            setIsRestoreSuccess(false);
          }}
        />
      )}

      <PainPointFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        mode={formModalMode}
        initialData={editData}
        onSubmit={handleFormSubmit}
      />

      {showBugModal && (
        <BugModal
          userEmail={user?.email || "Guest"}
          onClose={() => setShowBugModal(false)}
          setIsLoading={setIsLoading}
        />
      )}

      {showAboutModal && (
        <AboutModal onClose={() => setShowAboutModal(false)} />
      )}

      {!isAnyModalOpen && (
        <FabMenu
          onReportBug={() => setShowBugModal(true)}
          onAbout={() => setShowAboutModal(true)}
        />
      )}

      <Header user={user} onLogoutClick={() => setShowLogoutModal(true)} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black mb-2 flex items-center gap-3">
              Your <span className="text-orange-500">PainPoints</span>
              <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm font-bold">
                {activePoints.length}
              </span>
            </h1>
            <p className="text-zinc-500">
              Identify, pin, and eliminate pain points in your daily life.
            </p>
          </div>
        </div>

        {activePoints.length > 0 && (
          <FilterBar
            searchQuery={searchQuery}
            setSearchQuery={(val: any) => {
              cancelFocus();
              setSearchQuery(val);
            }}
            filterCategory={filterCategory}
            setFilterCategory={(val: any) => {
              cancelFocus();
              setFilterCategory(val);
            }}
            filterSeverity={filterSeverity}
            setFilterSeverity={(val: any) => {
              cancelFocus();
              setFilterSeverity(val);
            }}
            filterDate={filterDate}
            setFilterDate={(val: any) => {
              cancelFocus();
              setFilterDate(val);
            }}
            isFiltered={isFiltered}
            onReset={() => {
              cancelFocus();
              setFilterSeverity([]);
              setFilterCategory([]);
              setFilterDate([]);
              setSearchQuery("");
            }}
            sortBy={sortBy}
            setSortBy={(val: any) => {
              cancelFocus();
              setSortBy(val);
            }}
            isSelectionMode={isSelectionMode}
            onToggleSelectionMode={() => {
              setIsSelectionMode(!isSelectionMode);
              if (isSelectionMode) {
                setSelectedIds([]);
              }
            }}
            selectedCount={selectedIds.length}
            onBulkEliminate={() => {
              setItemToDelete(selectedIds);
              setIsDeleteModalOpen(true);
            }}
            onSelectAll={toggleAllSelection}
          />
        )}

        {displayPoints.length > 0 ? (
          <ul className="space-y-4 relative z-10">
            <AnimatePresence mode="popLayout" initial={false}>
              {displayPoints.map((pain, index) => (
                <motion.li
                  key={pain.id}
                  id={`pain-${pain.id}`}
                  layout
                  variants={itemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={listTransition}
                  className={`relative group rounded-xl transition-all duration-1000 ${
                    newlyPinnedId === pain.id
                      ? "ring-2 ring-orange-500 bg-orange-50 dark:bg-orange-900/30 shadow-[0_0_20px_rgba(249,115,22,0.3)] z-50"
                      : ""
                  }`}
                >
                  <button
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className={`absolute left-1 sm:left-2.5 top-1/2 -translate-y-1/2 mt-2 z-20 p-1 rounded-md transition-all ${
                      index === 0 || isSelectionMode
                        ? "hidden"
                        : "text-zinc-400 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/30 bg-white/50 dark:bg-black/50 backdrop-blur-sm sm:bg-transparent sm:backdrop-blur-none"
                    }`}
                    aria-label="Move entry up"
                  >
                    <ChevronUp size={18} />
                  </button>

                  <SortablePainPoint
                    pain={pain}
                    newlyPinnedId={newlyPinnedId}
                    handleOpenEdit={handleOpenEdit}
                    handleDeleteTrigger={(id) => {
                      setItemToDelete(id);
                      setIsDeleteModalOpen(true);
                    }}
                    formatDate={formatDate}
                    isSelectionMode={isSelectionMode}
                    isSelected={selectedIds.includes(pain.id)}
                    onToggleSelection={toggleSelection}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 px-6 text-center mt-4">
            <Pin size={36} className="text-zinc-400 mb-6" />
            <h3 className="text-2xl font-black mb-3">
              {activePoints.length > 0
                ? "No matches found"
                : "Everything is smooth sailing. Pin your PainPoint when it arises."}
            </h3>
          </div>
        )}

        {/* --- ELIMINATED PAINS SECTION --- */}
        {eliminatedPoints.length > 0 && (
          <div className="mt-20 pt-12 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
                Eliminated PainPoints
                <span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-sm font-bold">
                  {eliminatedPoints.length}
                </span>
              </h2>

              {!isEliminatedSelectionMode ? (
                <button
                  onClick={() => setIsEliminatedSelectionMode(true)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-orange-500 dark:hover:text-orange-500 transition-colors"
                >
                  <ListChecks size={16} />
                  Select
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setIsEliminatedSelectionMode(false);
                      setSelectedEliminatedIds([]);
                    }}
                    className="text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={toggleAllEliminated}
                    className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-orange-500"
                  >
                    {selectedEliminatedIds.length === eliminatedPoints.length
                      ? "Deselect All"
                      : "Select All"}
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence>
              {isEliminatedSelectionMode &&
                selectedEliminatedIds.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-4 overflow-hidden"
                  >
                    <div className="p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 rounded-xl flex items-center justify-between">
                      <span className="text-sm font-bold text-orange-700 dark:text-orange-400 ml-2">
                        {selectedEliminatedIds.length} items selected
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleRestoreTrigger(selectedEliminatedIds)
                          }
                          className="bg-zinc-900 dark:bg-white text-white dark:text-black px-4 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 hover:opacity-90 transition-opacity uppercase tracking-tight"
                        >
                          <RefreshCcw size={14} />
                          Restore Selected
                        </button>
                        <button
                          onClick={() =>
                            handlePermanentDeleteTrigger(selectedEliminatedIds)
                          }
                          className="bg-red-500 text-white px-4 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 hover:bg-red-600 transition-colors uppercase tracking-tight"
                        >
                          <Trash2 size={14} />
                          Delete Selected
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
            </AnimatePresence>

            <ul className="space-y-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {eliminatedPoints.map((pain) => (
                  <motion.li
                    key={pain.id}
                    id={`pain-${pain.id}`}
                    layout
                    variants={itemVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={listTransition}
                    className={`flex items-start w-full gap-3 rounded-xl transition-all duration-1000 ${
                      newlyPinnedId === pain.id
                        ? "ring-2 ring-orange-500 bg-orange-50 dark:bg-orange-900/30 shadow-[0_0_20px_rgba(249,115,22,0.3)] z-50"
                        : ""
                    }`}
                  >
                    {isEliminatedSelectionMode && (
                      <button
                        onClick={() => toggleEliminatedSelection(pain.id)}
                        className={`mt-6 shrink-0 transition-all ${
                          selectedEliminatedIds.includes(pain.id)
                            ? "text-orange-500 scale-110"
                            : "text-zinc-300 dark:text-zinc-700 hover:text-zinc-400"
                        }`}
                      >
                        {selectedEliminatedIds.includes(pain.id) ? (
                          <CheckSquare
                            size={22}
                            fill="currentColor"
                            className="fill-orange-500/10"
                          />
                        ) : (
                          <Square size={22} />
                        )}
                      </button>
                    )}

                    <div className="flex-1 min-w-0 wrap-break-word">
                      <EliminatedPoint
                        pain={pain}
                        formatDate={formatDate}
                        onRestore={handleRestoreTrigger}
                        onPermanentDelete={handlePermanentDeleteTrigger}
                      />
                      {pain.eliminated_at && (
                        <div className="mt-1.5 ml-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-600">
                          Resolved on {formatDate(pain.eliminated_at)}
                        </div>
                      )}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        )}
      </main>

      {!isAnyModalOpen && (
        <button
          onClick={handleOpenCreate}
          className="fixed bottom-8 right-8 z-40 flex items-center justify-center w-14 h-14 bg-orange-500 text-white rounded-full shadow-2xl shadow-orange-500/40 hover:bg-orange-600 hover:scale-105 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 dark:focus:ring-offset-black group"
          aria-label="Pin New PainPoint"
        >
          <Pin
            size={24}
            className="transition-transform group-hover:-rotate-[-30deg] group-hover:scale-110"
          />
        </button>
      )}
    </div>
  );
}
