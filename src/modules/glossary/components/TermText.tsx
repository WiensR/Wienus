'use client';

import TermSelectionArea from './TermSelectionArea';

const TermText = ({ report }: { report: string }) => (
  <TermSelectionArea>{report}</TermSelectionArea>
);

export default TermText;
