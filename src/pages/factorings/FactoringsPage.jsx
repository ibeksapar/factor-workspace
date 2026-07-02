import { FactoringsProvider } from '../../widgets/factorings/model/FactoringsProvider';
import { FactoringsPageContent } from '../../widgets/factorings/ui/FactoringsContent';

export function FactoringsPage() {
    return (
        <FactoringsProvider>
            <FactoringsPageContent />
        </FactoringsProvider>
    );
}
