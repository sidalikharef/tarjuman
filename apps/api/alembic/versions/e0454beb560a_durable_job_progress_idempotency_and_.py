from alembic import op
import sqlalchemy as sa


revision = 'e0454beb560a'
down_revision = '9c97ee7ea601'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('processing_jobs', sa.Column('progress', sa.Integer(), nullable=False, server_default='0'))
    op.add_column('processing_jobs', sa.Column('idempotency_key', sa.String(length=200), nullable=True))
    op.add_column('processing_jobs', sa.Column('cancel_requested', sa.Boolean(), nullable=False, server_default=sa.false()))
    op.create_unique_constraint('uq_job_workspace_idempotency', 'processing_jobs', ['workspace_id', 'idempotency_key'])


def downgrade() -> None:
    op.drop_constraint('uq_job_workspace_idempotency', 'processing_jobs', type_='unique')
    op.drop_column('processing_jobs', 'cancel_requested')
    op.drop_column('processing_jobs', 'idempotency_key')
    op.drop_column('processing_jobs', 'progress')
