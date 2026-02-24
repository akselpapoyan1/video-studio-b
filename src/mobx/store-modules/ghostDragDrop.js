import { action } from 'mobx';

export const startGhostDragUtil = (store, element, initialClickOffset, initialRowIndex, type = 'move') => {
    store.ghostState.isDragging = true;
    store.ghostState.draggedElement = element;
    store.ghostState.initialClickOffset = initialClickOffset;
    store.ghostState.initialClientX = null;
    store.ghostState.initialElementStart = element.timeFrame.start;
    // Create ghost copy
    store.ghostState.ghostElement = JSON.parse(JSON.stringify(element));
    store.ghostState.ghostElement.id = 'ghost-' + element.id;
    store.ghostState.isIncompatibleRow = false;
};

export const updateGhostElementWithPushUtil = (store, newPosition, rowIndex, isCompatible, draggedElement) => {
    if (!store.ghostState.ghostElement) return;
    const duration = draggedElement.timeFrame.end - draggedElement.timeFrame.start;
    store.ghostState.ghostElement.timeFrame.start = newPosition;
    store.ghostState.ghostElement.timeFrame.end = newPosition + duration;
    store.ghostState.ghostElement.row = rowIndex;
    store.ghostState.isIncompatibleRow = isCompatible;
};

export const updateAnimationGhostElementWithPushUtil = (store, newPosition, rowIndex, isCompatible, draggedElement) => {
    updateGhostElementWithPushUtil(store, newPosition, rowIndex, isCompatible, draggedElement);
};

export const finishGhostDragUtil = (store, finalPosition, rowIndex) => {
    if (!store.ghostState.isDragging || !store.ghostState.draggedElement) return;

    const elementId = store.ghostState.draggedElement.id;
    const element = store.editorElements.find(el => el.id === elementId);

    if (element && !store.ghostState.isIncompatibleRow) {
        const duration = element.timeFrame.end - element.timeFrame.start;
        element.timeFrame.start = finalPosition;
        element.timeFrame.end = finalPosition + duration;
        element.row = rowIndex;

        if (store.refreshElements) store.refreshElements();
    }

    resetGhostStateUtil(store);
};

export const finishAnimationGhostDragUtil = (store, finalPosition, rowIndex) => {
    finishGhostDragUtil(store, finalPosition, rowIndex);
};

export const resetGhostStateUtil = (store) => {
    store.ghostState.isDragging = false;
    store.ghostState.draggedElement = null;
    store.ghostState.ghostElement = null;
    store.ghostState.initialClientX = null;
    store.ghostState.initialElementStart = 0;
    store.ghostState.initialClickOffset = 0;
    store.ghostState.isIncompatibleRow = false;
};

export const startMultiGhostDragUtil = (store, selectedElements, draggedElement, initialClickOffset) => {
    store.ghostState.isMultiDragging = true;
    store.ghostState.draggedElement = draggedElement;
    store.ghostState.selectedElements = selectedElements;
    store.ghostState.initialClickOffset = initialClickOffset;
    store.ghostState.initialClientX = null;
    store.ghostState.initialElementStarts = selectedElements.map(el => el.timeFrame.start);

    store.ghostState.multiGhostElements = selectedElements.map(el => {
        const ghost = JSON.parse(JSON.stringify(el));
        ghost.id = 'ghost-' + el.id;
        return ghost;
    });
};

export const updateMultiGhostElementsUtil = (store, newPosition) => {
    if (!store.ghostState.isMultiDragging || !store.ghostState.draggedElement) return;
    const draggedIndex = store.ghostState.selectedElements.findIndex(el => el.id === store.ghostState.draggedElement.id);
    if (draggedIndex === -1) return;

    const originalStart = store.ghostState.initialElementStarts[draggedIndex];
    const delta = newPosition - originalStart;

    store.ghostState.multiGhostElements.forEach((ghost, idx) => {
        const originalElStart = store.ghostState.initialElementStarts[idx];
        const duration = ghost.timeFrame.end - ghost.timeFrame.start;
        const newStart = Math.max(0, originalElStart + delta);
        ghost.timeFrame.start = newStart;
        ghost.timeFrame.end = newStart + duration;
    });
};

export const finishMultiGhostDragUtil = (store, finalPosition) => {
    if (!store.ghostState.isMultiDragging || !store.ghostState.draggedElement) return;

    const draggedIndex = store.ghostState.selectedElements.findIndex(el => el.id === store.ghostState.draggedElement.id);
    if (draggedIndex === -1) return;

    const originalStart = store.ghostState.initialElementStarts[draggedIndex];
    const delta = finalPosition - originalStart;

    store.ghostState.selectedElements.forEach((selectedEl, idx) => {
        const storeEl = store.editorElements.find(el => el.id === selectedEl.id);
        if (storeEl) {
            const originalElStart = store.ghostState.initialElementStarts[idx];
            const duration = storeEl.timeFrame.end - storeEl.timeFrame.start;
            const newStart = Math.max(0, originalElStart + delta);
            storeEl.timeFrame.start = newStart;
            storeEl.timeFrame.end = newStart + duration;
        }
    });

    if (store.refreshElements) store.refreshElements();
    resetGhostStateUtil(store);
    store.ghostState.isMultiDragging = false;
    store.ghostState.multiGhostElements = [];
    store.ghostState.selectedElements = [];
};
