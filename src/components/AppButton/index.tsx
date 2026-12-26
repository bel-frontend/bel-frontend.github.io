import Button, { ButtonProps } from '@mui/material/Button';

export const AppButton = ({ sx, ...props }: ButtonProps) => {
    return (
        <Button
            disableElevation
            sx={{
                borderRadius: 0,
                px: 2,
                py: 0.5,
                ...sx,
            }}
            {...props}
        />
    );
};
