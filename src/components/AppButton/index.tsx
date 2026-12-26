import Button, { ButtonProps } from '@mui/material/Button';

export const AppButton = ({ sx, ...props }: ButtonProps) => {
    return (
        <Button
            disableElevation
            sx={{
                borderRadius: 'var(--radius-sm)',
                px: 2,
                py: 0.5,
                ...sx,
            }}
            {...props}
        />
    );
};
